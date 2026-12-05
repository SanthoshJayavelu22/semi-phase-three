import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import healthRoutes from '../routes/healthRoutes';

describe('Health API', () => {
  const app = express();
  app.use('/api/health', healthRoutes);

  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });
});
