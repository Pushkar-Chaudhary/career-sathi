const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const { parseProfile, toPublicUser } = require('../src/utils/profile');

test('profile input is trimmed and limited to known fields', () => {
  const { profile } = parseProfile({ stage: 'graduate', goal: '  Data analyst ', weeklyHours: 5, authVersion: 9 });
  assert.deepEqual(profile, { stage: 'graduate', goal: 'Data analyst', weeklyHours: 5 });
});

test('invalid profile input is rejected', () => {
  assert.ok(parseProfile({ stage: 'admin', goal: '', weeklyHours: 5 }).message);
  assert.ok(parseProfile({ stage: 'school', goal: 'x'.repeat(161), weeklyHours: 5 }).message);
  assert.ok(parseProfile({ stage: 'school', goal: '', weeklyHours: 0 }).message);
  assert.ok(parseProfile({ stage: 'school', goal: '', weeklyHours: '5' }).message);
  assert.ok(parseProfile(undefined).message);
});

test('public user never includes credentials and reports a missing profile as null', () => {
  const user = toPublicUser({ _id: '1', username: 'asha', email: 'a@example.com', password: 'hash' });
  assert.deepEqual(user, { id: '1', username: 'asha', email: 'a@example.com', profile: null });
});

test('profile updates require a signed-in session', async () => {
  const server = app.listen(0);
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/profile`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ stage: 'school', goal: '', weeklyHours: 5 })
    });
    assert.equal(response.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
