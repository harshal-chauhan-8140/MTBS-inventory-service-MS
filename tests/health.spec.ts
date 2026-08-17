import request from 'supertest';
import app from '../src/app.js';

describe('GET /health', () => {
  it('should return 200 with a running message', async () => {
    const response = await request(app).get('/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.msg).toBe('server is running.');
  });
});
