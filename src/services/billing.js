const { logger } = require('../middleware/logger');
const { subscriptions } = require('../models/subscription');
const { createTransaction, transactions } = require('../models/transaction');

async function chargeCustomer({ donorId, amount, currency }) {
  return {
    id: `txn_${Date.now()}`,
    donorId,
    amount,
    currency: currency || 'USD',
    status: 'succeeded',
    createdAt: new Date(),
  };
}

function getIntervalMs(interval) {
  const oneMinute = 60 * 1000;
  const oneHour = 60 * oneMinute;
  const oneDay = 24 * oneHour;
  switch (interval) {
    case 'daily':
      return oneDay;
    case 'monthly':
      return 30 * oneDay;
    case 'every5min':
      return 5 * oneMinute;
    case 'weekly':
      return 7 * oneDay;
    case 'every1min':
      return 1 * oneMinute;
    default:
      return oneDay; // fallback
  }
}

function isDueToCharge(subscription, nowMs) {
  if (!subscription.active) return false;
  const last = subscription.lastChargedAt ? new Date(subscription.lastChargedAt).getTime() : null;
  if (!last) return true;
  const intervalMs = getIntervalMs(subscription.interval);
  return nowMs - last >= intervalMs;
}

function startBillingSimulation(tickIntervalMs = 60000) {
  const intervalId = setInterval(() => {
    const now = new Date();
    const nowMs = now.getTime();
    for (const sub of subscriptions.values()) {
      try {
        if (!isDueToCharge(sub, nowMs)) continue;
        const txn = createTransaction({
          donorId: sub.donorId,
          amount: sub.amount,
          currency: sub.currency,
          status: 'succeeded',
        });
        transactions.push(txn);
        sub.lastChargedAt = now;
        subscriptions.set(sub.donorId, sub);
        logger.info('Charged subscription', {
          donorId: sub.donorId,
          amount: sub.amount,
          currency: sub.currency,
          interval: sub.interval,
          transactionId: txn.id,
        });
      } catch (error) {
        logger.error('Billing error', { error: error?.message || String(error) });
      }
    }
  }, tickIntervalMs);

  return intervalId;
}

module.exports = { chargeCustomer, startBillingSimulation };


