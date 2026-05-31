import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { generalLimiter } from './middlewares/rateLimitMiddleware';
import authRoutes from './routes/authRoutes';
import attendanceRoutes from './routes/attendanceRoutes';
import adminRoutes from './routes/adminRoutes';

const app = express();

// Security middlewares
app.use(helmet());
app.use(cors());
app.use(generalLimiter);

// Body parser
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Đã xảy ra lỗi' });
});

export default app;
