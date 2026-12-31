import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import healthRoutes from './routes/health.routes.js';
import studentRoutes from './routes/student.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

const app = express();

const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: clientOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '100kb' }));

app.use('/api/health', healthRoutes);

app.use('/api/students', (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      status: 'error',
      message: 'Database connection is currently unavailable',
    });
  }
  return next();
});
app.use('/api/students', studentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
