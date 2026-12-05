import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import authRoutes from '../routes/authRoutes';
import paymentRoutes from '../routes/paymentRoutes';
import instituteRoutes from '../routes/instituteRoutes';
import academicRoutes from '../routes/academicRoutes';
import examRoutes from '../routes/examRoutes';
import resultRoutes from '../routes/resultRoutes';
import revaluationRoutes from '../routes/revaluationRoutes';

describe('Core API Routes & Auth Guards', () => {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api', paymentRoutes);
  app.use('/api/institutes', instituteRoutes);
  app.use('/api/academic', academicRoutes);
  app.use('/api/exams', examRoutes);
  app.use('/api/results', resultRoutes);
  app.use('/api/revaluation', revaluationRoutes);

  it('GET /api/institutes/my-application requires auth (401)', async () => {
    const res = await request(app).get('/api/institutes/my-application');
    expect(res.status).toBe(401);
  });

  it('POST /api/payment/bank-transfer requires authentication (401)', async () => {
    const res = await request(app).post('/api/payment/bank-transfer').send({});
    expect(res.status).toBe(401);
  });

  it('GET /api/payment/bank-transfer/all requires admin auth (401)', async () => {
    const res = await request(app).get('/api/payment/bank-transfer/all');
    expect(res.status).toBe(401);
  });

  it('GET /api/results requires auth (401)', async () => {
    const res = await request(app).get('/api/results');
    expect(res.status).toBe(401);
  });

  it('GET /api/academic/courses requires auth (401)', async () => {
    const res = await request(app).get('/api/academic/courses');
    expect(res.status).toBe(401);
  });

  it('GET /api/exams requires auth (401)', async () => {
    const res = await request(app).get('/api/exams');
    expect(res.status).toBe(401);
  });

  it('GET /api/revaluation requires auth (401)', async () => {
    const res = await request(app).get('/api/revaluation');
    expect(res.status).toBe(401);
  });
});
