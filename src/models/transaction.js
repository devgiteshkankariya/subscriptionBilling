function createTransaction({ donorId, amount, currency, status }) {
  return {
    id: `txn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    donorId,
    amount,
    currency: currency || 'USD',
    timestamp: new Date(),
    status: status || 'pending',
  };
}

const transactions = [];

module.exports = { createTransaction, transactions };


