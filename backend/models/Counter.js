const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Counter = sequelize.define('Counter', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  countValue: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  }
}, {
  tableName: 'counters',
  timestamps: true
});

module.exports = Counter;