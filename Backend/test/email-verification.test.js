const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');

process.env.JWT_SECRET ||= 'test-secret-that-is-at-least-32-characters';
// Replace email delivery and the database before the app loads its controllers.
const emailService = require('../src/services/email.service');
let sendCode = async () => {};
emailService.isEmailConfigured = () => true;
emailService.sendEmailVerificationCode = (details) => sendCode(details);
const userModel = require('../src/models/user.model');
require('../src/models/rateLimitBucket.model').findOneAndUpdate = async () => ({ count: 1 });
const app = require('../src/app');

async function post(path, body) {
  const server = app.listen(0);
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/auth${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    });
    return { status: response.status, body: await response.json() };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

// An account stored before the emailVerified field existed.
const legacyUser = (fields = {}) => userModel.hydrate({ _id: '64b000000000000000000001', username: 'asha', email: 'asha@example.com', password: 'hash', ...fields });

test('accounts without a stored emailVerified field can verify with a correct code', async () => {
  const user = legacyUser({
    emailVerificationCodeHash: createHash('sha256').update('123456').digest('hex'),
    emailVerificationExpiresAt: new Date(Date.now() + 60000)
  });
  let filter;
  userModel.findOne = () => ({ select: async () => user });
  userModel.findOneAndUpdate = async (query) => { filter = query; return user; };

  const response = await post('/verify-email', { email: 'asha@example.com', code: '123456' });
  assert.equal(response.status, 200);
  assert.deepEqual(filter.emailVerified, { $ne: true });
});

test('a failed resend is reported and does not start the cooldown', async () => {
  const updates = [];
  userModel.findOne = () => ({ select: async () => legacyUser() });
  userModel.updateOne = async (_, update) => { updates.push(update); };
  sendCode = async () => { throw new Error('Invalid login'); };

  const response = await post('/resend-verification', { email: 'asha@example.com' });
  assert.equal(response.status, 502);
  assert.deepEqual(updates.at(-1), { $unset: { emailVerificationLastSentAt: 1 } });
});

test('a resend for an unknown address keeps the generic response', async () => {
  userModel.findOne = () => ({ select: async () => null });
  const response = await post('/resend-verification', { email: 'nobody@example.com' });
  assert.equal(response.status, 200);
  assert.match(response.body.message, /^If an unverified account exists/);
});
