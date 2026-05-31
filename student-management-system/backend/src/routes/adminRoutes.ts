import express from 'express';
import {
  getDashboardStatsHandler,
  getAllUsersHandler,
  addToBlacklistHandler,
  removeFromBlacklistHandler,
  getAllBlacklistHandler,
  createPaymentHandler,
} from '../controllers/adminController';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware';

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/dashboard-stats', getDashboardStatsHandler);
router.get('/users', getAllUsersHandler);
router.post('/blacklist/add', addToBlacklistHandler);
router.post('/blacklist/remove', removeFromBlacklistHandler);
router.get('/blacklist', getAllBlacklistHandler);
router.post('/users/:userId/payments', createPaymentHandler);

export default router;
