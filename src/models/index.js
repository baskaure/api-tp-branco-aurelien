const sequelize = require('../config/database');
const Category = require('./Category');
const Product = require('./Product');
const User = require('./User');
const RefreshToken = require('./RefreshToken');

module.exports = {
  sequelize,
  Category,
  Product,
  User,
  RefreshToken
};

