const { isProduction } = require('./is-production');

const configuredOrigins = new Set(
  (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);

function isTrustedFrontendOrigin(origin) {
  if (configuredOrigins.has(origin)) return true;
  return !isProduction() &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '');
}

module.exports = { isTrustedFrontendOrigin };
