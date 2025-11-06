import { Router } from 'express';
import aiRoutes from './aiRoutes.js';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'Frontdesk AI Supervisor API',
      version: '1.0.0'
    }
  });
});

// API routes
router.use('/ai', aiRoutes);

export default router;

