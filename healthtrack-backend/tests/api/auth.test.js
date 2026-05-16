const request = require('supertest');
const app = require('../../app');
const User = require('../../models/User');
const Profile = require('../../models/Profile');

describe('POST /api/auth/register', () => {
  it('creates a user, a primary profile, and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Asha Verma',
      email: 'asha@example.com',
      password: 'strongpass123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.primaryProfileId).toBeTruthy();

    const profiles = await Profile.find({ account: res.body.data._id });
    expect(profiles.length).toBe(1);
    expect(profiles[0].isPrimary).toBe(true);
    expect(profiles[0].relationship).toBe('self');
  });

  it('rejects duplicate email', async () => {
    await User.create({
      name: 'Existing',
      email: 'taken@example.com',
      password: 'password123',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Another',
      email: 'taken@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects short passwords via validator', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'X',
      email: 'x@example.com',
      password: 'abc',
    });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await User.create({
      name: 'Login User',
      email: 'login@example.com',
      password: 'mypassword',
    });
  });

  it('returns a token on correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'mypassword',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
  });

  it('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'wrongpass',
    });
    expect(res.status).toBe(401);
  });

  it('rejects unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'whatever',
    });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
