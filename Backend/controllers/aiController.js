import aiAgentService from '../services/AIAgentService.js';

export const handleIncomingCall = async (req, res, next) => {
  try {
    const { callerId, question } = req.body;

    if (!callerId || !question) {
      return res.status(400).json({
        success: false,
        error: 'callerId and question are required fields'
      });
    }

    const result = await aiAgentService.handleIncomingCall(callerId, question);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const handleSupervisorResponse = async (req, res, next) => {
  try {
    const { requestId, response } = req.body;

    if (!requestId || !response) {
      return res.status(400).json({
        success: false,
        error: 'requestId and response are required fields'
      });
    }

    const updatedRequest = await aiAgentService.handleSupervisorResponse(requestId, response);
    
    res.json({
      success: true,
      data: {
        request: updatedRequest,
        message: 'Response submitted successfully'
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingRequests = async (req, res, next) => {
  try {
    const requests = await aiAgentService.getPendingRequests();
    
    res.json({
      success: true,
      data: requests,
      count: requests.length
    });
  } catch (error) {
    next(error);
  }
};

export const getKnowledgeBase = async (req, res, next) => {
  try {
    const knowledge = await aiAgentService.getKnowledgeBase();
    
    res.json({
      success: true,
      data: knowledge,
      count: knowledge.length
    });
  } catch (error) {
    next(error);
  }
};

export const getSystemStats = async (req, res, next) => {
  try {
    const [requests, knowledge, stats] = await Promise.all([
      aiAgentService.getPendingRequests(),
      aiAgentService.getKnowledgeBase(),
      aiAgentService.getRequestStats()
    ]);

    res.json({
      success: true,
      data: {
        pendingRequests: requests.length,
        knowledgeBaseEntries: knowledge.length,
        requestStats: stats
      }
    });
  } catch (error) {
    next(error);
  }
};