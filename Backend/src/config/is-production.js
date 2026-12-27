// Vercel sets VERCEL_ENV itself, so a wrong or missing NODE_ENV in the project
// settings cannot switch off the production protections on the live site.
function isProduction(env = process.env) {
  return env.NODE_ENV?.trim().toLowerCase() === 'production' || env.VERCEL_ENV === 'production';
}

module.exports = { isProduction };
