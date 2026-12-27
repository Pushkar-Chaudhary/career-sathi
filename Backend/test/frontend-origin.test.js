const test = require('node:test');
const assert = require('node:assert/strict');

process.env.FRONTEND_URL = 'https://career-sathi.example/, https://www.career-sathi.example';
const { isTrustedFrontendOrigin, parseFrontendOrigins } = require('../src/config/frontend-origin');
const { validateRuntimeConfig } = require('../src/config/runtime-config');

test('a trailing slash in FRONTEND_URL does not block the site', () => {
  assert.equal(isTrustedFrontendOrigin('https://career-sathi.example'), true);
  assert.equal(isTrustedFrontendOrigin('https://www.career-sathi.example'), true);
  assert.equal(isTrustedFrontendOrigin('https://other.example'), false);
  assert.deepEqual(parseFrontendOrigins(' https://a.example/ ,, '), ['https://a.example']);
});

test('production starts with a trailing slash but still rejects a path or http', () => {
  const config = { MONGO_URI: 'x', JWT_SECRET: 'a'.repeat(32), GOOGLE_GENAI_API_KEY: 'x', NODE_ENV: 'production' };
  assert.doesNotThrow(() => validateRuntimeConfig({ ...config, FRONTEND_URL: 'https://a.example/' }));
  assert.throws(() => validateRuntimeConfig({ ...config, FRONTEND_URL: 'https://a.example/path' }));
  assert.throws(() => validateRuntimeConfig({ ...config, FRONTEND_URL: 'http://localhost:5173' }));
});
