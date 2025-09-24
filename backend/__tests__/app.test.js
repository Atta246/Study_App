import app from '../src/app.js';
import request from 'supertest';

describe('Health Check', () => {
  test('GET /health should return status OK', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);
    
    expect(response.body.status).toBe('OK');
    expect(response.body.environment).toBe('development');
  });
});

describe('Auth Routes', () => {
  test('POST /api/auth/signup should require name, email, and password', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'test@example.com'
        // missing name and password
      })
      .expect(400);
    
    expect(response.body.error).toBe('Validation failed');
  });
});
