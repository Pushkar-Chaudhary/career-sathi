// Browsers send origins without a trailing slash, so ignore one in the setting.
function parseFrontendOrigins(value) {
  return (value || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

const configuredOrigins = new Set(parseFrontendOrigins(process.env.FRONTEND_URL));

function isTrustedFrontendOrigin(origin) {
  if (configuredOrigins.has(origin)) return true;
  return process.env.NODE_ENV !== 'production' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '');
}

module.exports = { isTrustedFrontendOrigin, parseFrontendOrigins };
