const express = require('express');
const { verifyJWT } = require('../middleware/auth');
const { Subscription, subscriptions } = require('../models/subscription');
const { validateSubscriptionPayload } = require('../utils/validators');
const { generateTagsAndSummary } = require('../services/llm');

const router = express.Router();

router.post('/', verifyJWT, async (req, res) => {
  const { valid, errors } = validateSubscriptionPayload(req.body);
  if (!valid) {
    return res.status(400).json({ errors });
  }
  console.log('req.body', req.body); 
  const { donorId, amount, currency, interval, campaignDescription } = req.body;

  try {
    const { tags, summary } = await generateTagsAndSummary(campaignDescription || '');
   
    const sub = new Subscription({
      donorId,
      amount,
      currency,
      interval,
      campaignDescription: campaignDescription || '',
      tags,
      summary,
      active: true,
      createdAt: new Date(),
      lastChargedAt: null,
    });

    subscriptions.set(donorId, sub);
    return res.status(201).json({ subscription: sub });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create subscription' });
  }
});

router.delete('/:donorId', verifyJWT, (req, res) => {
  const { donorId } = req.params;
  const sub = subscriptions.get(donorId);
  if (!sub) {
    return res.status(404).json({ error: 'Subscription not found' });
  }
  sub.active = false;
  subscriptions.set(donorId, sub);
  return res.json({ message: 'Subscription deactivated' });
});

router.get('/', verifyJWT, (req, res) => {
  const active = Array.from(subscriptions.values()).filter((s) => s.active);
  return res.json({ subscriptions: active });
});

module.exports = router;


