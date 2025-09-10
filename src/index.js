require('dotenv').config();
const express = require('express');
const env = require('./config/env');
const { requestLogger, logger } = require('./middleware/logger');
const { startBillingSimulation } = require('./services/billing');

const authRoutes = require('./routes/auth');
const subscriptionsRoutes = require('./routes/subscriptions');
const transactionsRoutes = require('./routes/transactions');
const logsRoutes = require('./routes/logs');

const app = express();
app.use(express.json());
app.use(requestLogger);

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/auth', authRoutes);
app.use('/subscriptions', subscriptionsRoutes);
app.use('/transactions', transactionsRoutes);
app.use('/logs', logsRoutes);

let stopBilling = null;
if (require.main === module) {
  stopBilling = startBillingSimulation({
    intervalMs: env.billingTickMs,
    onTick: async () => {
      logger.info('billing_tick');
    },
  });

  app.listen(env.port, () => {
    logger.info(`Server listening on port ${env.port}`);
  });
}

module.exports = app;


