const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

const TEST_EMAIL = 'integration.test@example.com';

beforeAll(async () => {
  // Create the schema in the real PostgreSQL test database
  const sql = fs.readFileSync(path.join(__dirname, '../db/init.sql'), 'utf8');
  await pool.query(sql);
});

// Clean up test data after every test
afterEach(async () => {
  await pool.query('DELETE FROM users WHERE email = $1', [TEST_EMAIL]);
});

afterAll(async () => {
  await pool.end();
});

describe('POST /users (integration, real PostgreSQL, no mocks)', () => {
  test('creates a user and stores it in the database', async () => {
    const res = await request(app)
      .post('/users')
      .send({ name: 'Test User', email: TEST_EMAIL, password: 'Secret123!' });

    // API response
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Test User', email: TEST_EMAIL });
    expect(res.body.id).toBeDefined();
    expect(res.body.password_hash).toBeUndefined();

    // Verify directly in the database
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [
      TEST_EMAIL,
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0].id).toBe(res.body.id);
    expect(rows[0].name).toBe('Test User');
    expect(rows[0].password_hash).not.toBe('Secret123!'); // stored hashed
  });

  test('rejects a duplicate email with 409', async () => {
    const body = { name: 'Test User', email: TEST_EMAIL, password: 'Secret123!' };
    await request(app).post('/users').send(body).expect(201);
    const res = await request(app).post('/users').send(body);
    expect(res.status).toBe(409);
  });

  test('rejects missing fields with 400', async () => {
    const res = await request(app).post('/users').send({ email: TEST_EMAIL });
    expect(res.status).toBe(400);
  });
});
