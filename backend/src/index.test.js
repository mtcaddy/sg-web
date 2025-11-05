const request = require('supertest');
const app = require('./index');

describe('Application Health', () => {
  test('GET /health should return 200', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('healthy');
  });

  test('GET /health/ready should return 200', async () => {
    const response = await request(app).get('/health/ready');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ready');
  });

  test('GET /health/live should return 200', async () => {
    const response = await request(app).get('/health/live');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('live');
  });
});

describe('API Endpoints', () => {
  test('GET /api/status should return API status', async () => {
    const response = await request(app).get('/api/status');
    expect(response.status).toBe(200);
    expect(response.body.message).toBe('API is running');
    expect(response.body.version).toBe('1.0.0');
  });

  test('POST /api/data with invalid data should return 400', async () => {
    const response = await request(app)
      .post('/api/data')
      .send({ invalid: 'data' });
    expect(response.status).toBe(400);
  });

  test('POST /api/data with valid data should return 200', async () => {
    const response = await request(app)
      .post('/api/data')
      .send({ name: 'Test User', email: 'test@example.com' });
    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Data received successfully');
  });

  test('GET /nonexistent should return 404', async () => {
    const response = await request(app).get('/nonexistent');
    expect(response.status).toBe(404);
  });
});
