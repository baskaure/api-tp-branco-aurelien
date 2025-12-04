module.exports = {
  accessTokenSecret: process.env.JWT_SECRET || 'default_access_secret_change_in_production',
  refreshTokenSecret: process.env.JWT_REFRESH_SECRET || 'default_refresh_secret_change_in_production',
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || '15m',
  refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || '7d'
};

