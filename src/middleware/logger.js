const winston = require('winston');
const env = require('../config/env');

const logger = winston.createLogger({
  level: env.logLevel,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [new winston.transports.Console()],
});

// In-memory log store
const logs = [];

function requestLogger(req, res, next) {
  const timestamp = new Date().toISOString();

  const headers = { ...(req.headers || {}) };
  if (headers.authorization) {
    headers.authorization = '[REDACTED]';
  }

  const entry = {
    level: 'info',
    message: 'http_request',
    method: req.method,
    url: req.originalUrl || req.url,
    body: req.body || {},
    headers,
    timestamp,
  };

  logs.push(entry);
  logger.info(entry.message, entry);
  next();
}

module.exports = { logger, requestLogger, logs };


