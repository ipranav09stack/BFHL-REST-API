import request from 'supertest';
import app from '../src/app';

describe('POST /bfhl Integration', () => {
  it('should return 400 for missing data', async () => {
    const res = await request(app).post('/bfhl').send({});
    expect(res.status).toBe(400);
    expect(res.body.is_success).toBe(false);
  });

  it('should return 400 for non-array data', async () => {
    const res = await request(app).post('/bfhl').send({ data: 'string' });
    expect(res.status).toBe(400);
    expect(res.body.is_success).toBe(false);
  });

  it('should return 200 with valid processing results', async () => {
    const res = await request(app)
      .post('/bfhl')
      .set('X-Request-Id', 'INTEGRATION-123')
      .send({ data: ['A', '1', '22', '$', 'B', '7'] });

    expect(res.status).toBe(200);
    expect(res.body.is_success).toBe(true);
    expect(res.body.request_id).toBe('INTEGRATION-123');
    expect(res.body.sum).toBe('30');
    expect(res.body.odd_numbers).toEqual(['1', '7']);
  });
});

describe('GET /bfhl/status/:correlationId Integration', () => {
  it('should return 404 for unknown task', async () => {
    const res = await request(app).get('/bfhl/status/unknown-id');
    expect(res.status).toBe(404);
  });
});
