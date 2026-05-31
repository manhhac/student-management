import express from 'express';
import {
  checkInHandler,
  getMyAttendanceHandler,
} from '../controllers/attendanceController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = express.Router();

router.post('/check-in', authMiddleware, checkInHandler);
router.get('/my-attendance', authMiddleware, getMyAttendanceHandler);

export default router;
