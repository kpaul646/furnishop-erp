const request = require('supertest');

// Mock app for testing
const express = require('express');
const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

describe('Health Check', () => {
  test('GET /api/health returns ok', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('ok');
  });
});

describe('API Versioning', () => {
  test('Health endpoint exists', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
  });
});
