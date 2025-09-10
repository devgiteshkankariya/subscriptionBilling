const express = require('express');
const { verifyJWT } = require('../middleware/auth');
const { createTransaction, transactions } = require('../models/transaction');

const router = express.Router();

router.get('/', verifyJWT, (req, res) => {
  return res.json({ transactions });
});

router.post('/mock', verifyJWT, (req, res) => {
  const { donorId } = req.body || {};
  if (!donorId || typeof donorId !== 'string' || donorId.trim() === '') {
    return res.status(400).json({ error: 'donorId is required' });
  }
  const txn = createTransaction({ donorId, amount: 10, currency: 'USD', status: 'succeeded' });
  transactions.push(txn);
  return res.status(201).json({ transaction: txn });
});

module.exports = router;


