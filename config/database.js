/*
 * This module exists to dynamically construct the right configuration for the
 * sequelize command line tool for migrations.
 */
const fs = require('fs');
const path = require('path');

const nodeEnv = process.env.NODE_ENV || 'development';

let connectorConfig = null;
// TODO: rely on node-config instead to ensure proper merge of different environments
let connectorConfigFile = path.join(__dirname, `${nodeEnv}.json`);

if (fs.existsSync(connectorConfigFile)) {
  connectorConfig = JSON.parse(fs.readFileSync(connectorConfigFile));
}
else {
  connectorConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'default.json')));
}

module.exports = {};

module.exports[nodeEnv] = {
  'url': process.env.DB_CONNECTION_STRING || connectorConfig['postgres']['url'],
  'dialect': 'postgresql',
};
let useTLS = process.env.DB_USE_TLS || connectorConfig['postgres']['useTLS']
if (String(useTLS).toLowerCase() === 'true') {
  module.exports[nodeEnv]['dialectOptions'] = {
    ssl: {
      require: true,
      rejectUnauthorized: true
    }
  }
};
