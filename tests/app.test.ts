import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { app } from '../src/app.js';

const request = supertest(app);

describe('GET /health', () => {
  it('should return 200 OK', async () => {
    const res = await request.get('/health');
    expect(res.statusCode).toEqual(200);
  });
});

describe.each([
  { operation: 'add', positiveResult: 15, negativeResult: -5 },
  { operation: 'subtract', positiveResult: 5, negativeResult: -15 },
  { operation: 'multiply', positiveResult: 50, negativeResult: -50 },
  { operation: 'divide', positiveResult: 2, negativeResult: -2 },
])('GET /api/v1/$operation', ({ operation, positiveResult, negativeResult }) => {
  const path = `/api/v1/${operation}`;

  it('should return the correct result', async () => {
    const res = await request.get(path).query({ a: '10', b: '5' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ result: positiveResult });
  });

  it('should handle negative numbers', async () => {
    const res = await request.get(path).query({ a: '-10', b: '5' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ result: negativeResult });
  });

  it('should return 400 if an operand is missing', async () => {
    const res = await request.get(path).query({ a: '10' });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid operands' });
  });

  it('should return 400 if an operand is not a number', async () => {
    const res = await request.get(path).query({ a: 'foo', b: '5' });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid operands' });
  });
});

describe('GET /api/v1/divide', () => {
  it('should return 400 when b is 0', async () => {
    const res = await request.get('/api/v1/divide').query({ a: '10', b: '0' });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ error: 'Division by zero' });
  });
});