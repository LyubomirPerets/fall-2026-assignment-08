import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { app } from '../src/app.js';

const request = supertest(app);

// ============================================================
// Health endpoint — example provided, do not modify
// ============================================================
describe('GET /health', () => {
  it('should return 200 OK', async () => {
    const res = await request.get('/health');
    expect(res.statusCode).toEqual(200);
  });
});

// ============================================================
// Shared validation tests for every arithmetic endpoint
// ============================================================
function describeValidation(path: string) {
  it('should return 400 if operands are missing', async () => {
    const onlyA = await request.get(path).query({ a: '5' });
    expect(onlyA.statusCode).toEqual(400);
    expect(onlyA.body).toEqual({ error: 'Invalid operands' });

    const onlyB = await request.get(path).query({ b: '5' });
    expect(onlyB.statusCode).toEqual(400);
    expect(onlyB.body).toEqual({ error: 'Invalid operands' });

    const none = await request.get(path);
    expect(none.statusCode).toEqual(400);
    expect(none.body).toEqual({ error: 'Invalid operands' });

    const empty = await request.get(path).query({ a: '', b: '3' });
    expect(empty.statusCode).toEqual(400);
    expect(empty.body).toEqual({ error: 'Invalid operands' });
  });

  it('should return 400 if operands are not numbers', async () => {
    const badA = await request.get(path).query({ a: 'foo', b: '2' });
    expect(badA.statusCode).toEqual(400);
    expect(badA.body).toEqual({ error: 'Invalid operands' });

    const badB = await request.get(path).query({ a: '2', b: 'bar' });
    expect(badB.statusCode).toEqual(400);
    expect(badB.body).toEqual({ error: 'Invalid operands' });

    const mixed = await request.get(path).query({ a: '12abc', b: '2' });
    expect(mixed.statusCode).toEqual(400);
    expect(mixed.body).toEqual({ error: 'Invalid operands' });
  });
}

// ============================================================
// Add endpoint
// ============================================================
describe('GET /api/v1/add', () => {
  it('should return the sum of two numbers', async () => {
    const res = await request.get('/api/v1/add').query({ a: '10', b: '5' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: 15 });
  });

  it('should handle decimal numbers', async () => {
    const res = await request.get('/api/v1/add').query({ a: '1.5', b: '2.25' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: 3.75 });
  });

  it('should handle negative numbers', async () => {
    const res = await request.get('/api/v1/add').query({ a: '-10', b: '-5' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: -15 });
  });

  describeValidation('/api/v1/add');
});

// ============================================================
// Subtract endpoint
// ============================================================
describe('GET /api/v1/subtract', () => {
  it('should return the difference of two numbers', async () => {
    const res = await request.get('/api/v1/subtract').query({ a: '10', b: '5' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: 5 });
  });

  it('should handle negative numbers', async () => {
    const res = await request.get('/api/v1/subtract').query({ a: '-10', b: '-5' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: -5 });
  });

  describeValidation('/api/v1/subtract');
});

// ============================================================
// Multiply endpoint
// ============================================================
describe('GET /api/v1/multiply', () => {
  it('should return the product of two numbers', async () => {
    const res = await request.get('/api/v1/multiply').query({ a: '10', b: '5' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: 50 });
  });

  it('should handle negative numbers', async () => {
    const res = await request.get('/api/v1/multiply').query({ a: '-10', b: '5' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: -50 });
  });

  it('should return 0 when multiplying by zero', async () => {
    const res = await request.get('/api/v1/multiply').query({ a: '7', b: '0' });
    expect(res.statusCode).toEqual(200);
    expect(res.body.result).toBe(0);
  });

  describeValidation('/api/v1/multiply');
});

// ============================================================
// Divide endpoint
// ============================================================
describe('GET /api/v1/divide', () => {
  it('should return the quotient of two numbers', async () => {
    const res = await request.get('/api/v1/divide').query({ a: '10', b: '4' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: 2.5 });
  });

  it('should handle negative numbers', async () => {
    const res = await request.get('/api/v1/divide').query({ a: '-10', b: '5' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ result: -2 });
  });

  it('should allow a zero numerator', async () => {
    const res = await request.get('/api/v1/divide').query({ a: '0', b: '5' });
    expect(res.statusCode).toEqual(200);
    expect(res.body.result).toBe(0);
  });

  describeValidation('/api/v1/divide');

  it('should return 400 when b is 0 (division by zero)', async () => {
    const res = await request.get('/api/v1/divide').query({ a: '10', b: '0' });
    expect(res.statusCode).toEqual(400);
    expect(res.body).toEqual({ error: 'Division by zero' });
  });
});
