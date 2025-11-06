import HelpRequest from '../models/HelpRequest.js';
import KnowledgeBase from '../models/KnowledgeBase.js';

/**
 * Get all help requests with filtering and pagination
 */
export const getAllHelpRequests = async (req, res, next) => {
  try {
    const {
      status,
      callerId,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (callerId) {
      filter.callerId = { $regex: callerId, $options: 'i' };
    }

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const [requests, totalCount] = await Promise.all([
      HelpRequest.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      HelpRequest.countDocuments(filter)
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNext = pageNum < totalPages;
    const hasPrev = pageNum > 1;

    res.json({
      success: true,
      data: {
        requests,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          hasNext,
          hasPrev,
          limit: limitNum
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a specific help request by ID
 */
export const getHelpRequestById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const request = await HelpRequest.findOne({ requestId: id });
    
    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Help request not found'
      });
    }

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get help requests by caller ID
 */
export const getHelpRequestsByCaller = async (req, res, next) => {
  try {
    const { callerId } = req.params;
    const { limit = 50 } = req.query;

    const requests = await HelpRequest.find({ callerId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: requests,
      count: requests.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a help request (for admin purposes)
 */
export const updateHelpRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, supervisorResponse, metadata } = req.body;

    const request = await HelpRequest.findOne({ requestId: id });
    
    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Help request not found'
      });
    }

    // Update allowed fields
    const updates = {};
    
    if (status && ['pending', 'resolved', 'unresolved', 'timed_out'].includes(status)) {
      updates.status = status;
      if (status === 'resolved') {
        updates.resolvedAt = new Date();
      }
    }
    
    if (supervisorResponse) {
      updates.supervisorResponse = supervisorResponse;
    }
    
    if (metadata) {
      updates.metadata = { ...request.metadata, ...metadata };
    }

    const updatedRequest = await HelpRequest.findOneAndUpdate(
      { requestId: id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: updatedRequest,
      message: 'Help request updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a help request (admin only)
 */
export const deleteHelpRequest = async (req, res, next) => {
  try {
    const { id } = req.params;

    const request = await HelpRequest.findOneAndDelete({ requestId: id });
    
    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Help request not found'
      });
    }

    res.json({
      success: true,
      message: 'Help request deleted successfully',
      data: request
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get help request statistics
 */
export const getHelpRequestStats = async (req, res, next) => {
  try {
    const stats = await HelpRequest.aggregate([
      {
        $facet: {
          statusCounts: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 }
              }
            }
          ],
          dailyRequests: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$createdAt'
                  }
                },
                count: { $sum: 1 }
              }
            },
            { $sort: { _id: -1 } },
            { $limit: 30 }
          ],
          escalationReasons: [
            {
              $group: {
                _id: '$metadata.escalationReason',
                count: { $sum: 1 }
              }
            }
          ],
          averageResolutionTime: [
            {
              $match: {
                status: 'resolved',
                resolvedAt: { $exists: true }
              }
            },
            {
              $project: {
                resolutionTime: {
                  $divide: [
                    { $subtract: ['$resolvedAt', '$createdAt'] },
                    1000 * 60 // Convert to minutes
                  ]
                }
              }
            },
            {
              $group: {
                _id: null,
                averageTime: { $avg: '$resolutionTime' },
                minTime: { $min: '$resolutionTime' },
                maxTime: { $max: '$resolutionTime' }
              }
            }
          ]
        }
      }
    ]);

    // Transform the stats into a more usable format
    const transformedStats = {
      statusCounts: stats[0].statusCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      dailyRequests: stats[0].dailyRequests,
      escalationReasons: stats[0].escalationReasons,
      resolutionTimes: stats[0].averageResolutionTime[0] || {}
    };

    // Add total requests count
    transformedStats.totalRequests = Object.values(transformedStats.statusCounts)
      .reduce((sum, count) => sum + count, 0);

    res.json({
      success: true,
      data: transformedStats
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Search help requests by question text
 */
export const searchHelpRequests = async (req, res, next) => {
  try {
    const { q: searchTerm, page = 1, limit = 20 } = req.query;

    if (!searchTerm) {
      return res.status(400).json({
        success: false,
        error: 'Search term is required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Text search on question field
    const [requests, totalCount] = await Promise.all([
      HelpRequest.find(
        { $text: { $search: searchTerm } },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      HelpRequest.countDocuments({ $text: { $search: searchTerm } })
    ]);

    const totalPages = Math.ceil(totalCount / limitNum);

    res.json({
      success: true,
      data: {
        requests,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          limit: limitNum,
          searchTerm
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk update help requests (for admin operations)
 */
export const bulkUpdateHelpRequests = async (req, res, next) => {
  try {
    const { requestIds, updates } = req.body;

    if (!requestIds || !Array.isArray(requestIds) || requestIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'requestIds array is required'
      });
    }

    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'updates object is required'
      });
    }

    // Filter allowed update fields
    const allowedUpdates = ['status', 'supervisorResponse'];
    const filteredUpdates = {};
    
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    if (Object.keys(filteredUpdates).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid fields to update'
      });
    }

    // Add resolvedAt timestamp if status is being updated to resolved
    if (filteredUpdates.status === 'resolved') {
      filteredUpdates.resolvedAt = new Date();
    }

    const result = await HelpRequest.updateMany(
      { requestId: { $in: requestIds } },
      { $set: filteredUpdates }
    );

    res.json({
      success: true,
      data: {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
        message: `Updated ${result.modifiedCount} help requests`
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export help requests (for reporting purposes)
 */
export const exportHelpRequests = async (req, res, next) => {
  try {
    const { format = 'json', startDate, endDate } = req.query;

    // Build date filter if provided
    const dateFilter = {};
    if (startDate) {
      dateFilter.createdAt = { $gte: new Date(startDate) };
    }
    if (endDate) {
      dateFilter.createdAt = { 
        ...dateFilter.createdAt,
        $lte: new Date(endDate) 
      };
    }

    const requests = await HelpRequest.find(dateFilter)
      .sort({ createdAt: -1 })
      .lean();

    if (format === 'csv') {
      // Simple CSV export
      const csvHeaders = 'Request ID,Caller ID,Question,Status,Supervisor Response,Created At,Resolved At\n';
      const csvRows = requests.map(request => 
        `"${request.requestId}","${request.callerId}","${request.question.replace(/"/g, '""')}","${request.status}","${(request.supervisorResponse || '').replace(/"/g, '""')}","${request.createdAt}","${request.resolvedAt || ''}"`
      ).join('\n');
      
      const csv = csvHeaders + csvRows;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=help-requests-export.csv');
      return res.send(csv);
    }

    // Default JSON export
    res.json({
      success: true,
      data: requests,
      exportInfo: {
        format: 'json',
        count: requests.length,
        exportedAt: new Date().toISOString(),
        dateRange: { startDate, endDate }
      }
    });
  } catch (error) {
    next(error);
  }
};