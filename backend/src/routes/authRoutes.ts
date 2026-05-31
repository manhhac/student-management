import express from 'express';
import {
  sendOTPHandler,
  verifyOTPHandler,
  loginWithPasswordHandler,
  refreshTokenHandler,
} from '../controllers/authController';
import { authLimiter } from '../middlewares/rateLimitMiddleware';

const router = express.Router();

router.post('/send-otp', authLimiter, sendOTPHandler);
router.post('/verify-otp', authLimiter, verifyOTPHandler);
router.post('/login-password', authLimiter, loginWithPasswordHandler);
router.post('/refresh-token', refreshTokenHandler);

export default router;
