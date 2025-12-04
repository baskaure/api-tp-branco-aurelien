const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const { v4: uuidv4 } = require('uuid');

const RefreshToken = sequelize.define('RefreshToken', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  token: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  is_revoked: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'refresh_tokens',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens' });

RefreshToken.generateToken = async function(userId, expiryDays = 7) {
  const token = uuidv4();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiryDays);
  
  const refreshToken = await this.create({
    token,
    user_id: userId,
    expires_at: expiresAt
  });
  
  return refreshToken;
};

RefreshToken.verifyToken = async function(token) {
  const refreshToken = await this.findOne({
    where: {
      token,
      is_revoked: false
    },
    include: [{ model: User, as: 'user' }]
  });
  
  if (!refreshToken) {
    return null;
  }
  
  if (new Date() > refreshToken.expires_at) {
    await refreshToken.update({ is_revoked: true });
    return null;
  }
  
  return refreshToken;
};

RefreshToken.prototype.revoke = async function() {
  return this.update({ is_revoked: true });
};

module.exports = RefreshToken;

