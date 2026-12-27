const test = require('node:test');
const assert = require('node:assert/strict');
const { isProduction } = require('../src/config/is-production');

test('Vercel production counts as production whatever NODE_ENV says', () => {
  assert.equal(isProduction({ NODE_ENV: 'development', VERCEL_ENV: 'production' }), true);
  assert.equal(isProduction({ VERCEL_ENV: 'production' }), true);
  assert.equal(isProduction({ NODE_ENV: 'production' }), true);
  assert.equal(isProduction({ NODE_ENV: ' Production ' }), true);
});

test('local and preview environments are not production', () => {
  assert.equal(isProduction({}), false);
  assert.equal(isProduction({ NODE_ENV: 'development' }), false);
  assert.equal(isProduction({ NODE_ENV: 'development', VERCEL_ENV: 'preview' }), false);
});
