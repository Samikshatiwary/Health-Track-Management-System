const request = require('supertest');
const app = require('../../app');
const Profile = require('../../models/Profile');
const { createUserAndToken } = require('../helpers/auth');

describe('Profile scoping via X-Profile-Id header', () => {
  it('isolates one user\'s medicines from another user\'s', async () => {
    const alice = await createUserAndToken({ email: 'alice@example.com' });
    const bob = await createUserAndToken({ email: 'bob@example.com' });

    // Alice adds a medicine to her primary profile (no X-Profile-Id needed)
    const created = await request(app)
      .post('/api/medicines')
      .set('Authorization', `Bearer ${alice.token}`)
      .send({
        name: 'Paracetamol',
        dosage: '500mg',
        frequency: 'twice-daily',
        startDate: new Date().toISOString(),
      });
    expect(created.status).toBe(201);

    // Bob lists his medicines — should not see Alice's
    const bobList = await request(app)
      .get('/api/medicines')
      .set('Authorization', `Bearer ${bob.token}`);
    expect(bobList.status).toBe(200);
    expect(bobList.body.data || bobList.body).toBeDefined();
    const list = bobList.body.data || bobList.body;
    const names = Array.isArray(list) ? list.map((m) => m.name) : [];
    expect(names).not.toContain('Paracetamol');
  });

  it('denies access when caller is not owner or shared', async () => {
    const alice = await createUserAndToken({ email: 'alice2@example.com' });
    const bob = await createUserAndToken({ email: 'bob2@example.com' });

    // Bob attempts to use Alice's profile id
    const res = await request(app)
      .get('/api/medicines')
      .set('Authorization', `Bearer ${bob.token}`)
      .set('X-Profile-Id', alice.profile._id.toString());

    expect(res.status).toBe(403);
  });

  it('lets a caregiver read another profile they were shared into', async () => {
    const owner = await createUserAndToken({ email: 'owner@example.com' });
    const caregiver = await createUserAndToken({ email: 'cg@example.com' });

    await Profile.findByIdAndUpdate(owner.profile._id, {
      $push: { sharedWith: { user: caregiver.user._id, role: 'caregiver' } },
    });

    const res = await request(app)
      .get('/api/medicines')
      .set('Authorization', `Bearer ${caregiver.token}`)
      .set('X-Profile-Id', owner.profile._id.toString());

    expect(res.status).toBe(200);
  });

  it('blocks view-only caregivers from writing', async () => {
    const owner = await createUserAndToken({ email: 'owner2@example.com' });
    const viewer = await createUserAndToken({ email: 'viewer@example.com' });

    await Profile.findByIdAndUpdate(owner.profile._id, {
      $push: { sharedWith: { user: viewer.user._id, role: 'view-only' } },
    });

    const res = await request(app)
      .post('/api/medicines')
      .set('Authorization', `Bearer ${viewer.token}`)
      .set('X-Profile-Id', owner.profile._id.toString())
      .send({
        name: 'Aspirin',
        dosage: '75mg',
        frequency: 'once-daily',
        startDate: new Date().toISOString(),
      });

    expect(res.status).toBe(403);
  });
});
