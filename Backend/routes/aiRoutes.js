import express from 'express';
import {
  handleIncomingCall,
  handleSupervisorResponse,
  getPendingRequests,
  getKnowledgeBase,
  getSystemStats
} from '../controllers/aiController.js';

import {
  getAllHelpRequests,
  getHelpRequestById,
  getHelpRequestsByCaller,
  updateHelpRequest,
  deleteHelpRequest,
  getHelpRequestStats,
  searchHelpRequests,
  bulkUpdateHelpRequests,
  exportHelpRequests
} from '../controllers/helpRequestController.js';

const router = express.Router();

// AI Agent endpoints
router.post('/incoming-call', handleIncomingCall);
router.post('/supervisor-response', handleSupervisorResponse);
router.get('/pending-requests', getPendingRequests);
router.get('/knowledge-base', getKnowledgeBase);
router.get('/stats', getSystemStats);

// Help Request management endpoints
router.get('/help-requests', getAllHelpRequests);
router.get('/help-requests/search', searchHelpRequests);
router.get('/help-requests/stats', getHelpRequestStats);
router.get('/help-requests/export', exportHelpRequests);
router.get('/help-requests/:id', getHelpRequestById);
router.get('/help-requests/caller/:callerId', getHelpRequestsByCaller);
router.put('/help-requests/:id', updateHelpRequest);
router.delete('/help-requests/:id', deleteHelpRequest);
router.patch('/help-requests/bulk-update', bulkUpdateHelpRequests);

export default router;