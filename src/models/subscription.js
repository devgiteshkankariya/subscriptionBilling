class Subscription {
  constructor({
    donorId,
    amount,
    currency,
    interval,
    campaignDescription,
    tags,
    summary,
    active,
    createdAt,
    lastChargedAt,
  }) {
    this.donorId = donorId;
    this.amount = amount;
    this.currency = currency || 'USD';
    this.interval = interval; // e.g., 'monthly', 'weekly'
    this.campaignDescription = campaignDescription || '';
    this.tags = Array.isArray(tags) ? tags : [];
    this.summary = summary || '';
    this.active = typeof active === 'boolean' ? active : true;
    this.createdAt = createdAt || new Date();
    this.lastChargedAt = typeof lastChargedAt !== 'undefined' ? lastChargedAt : null;
  }
}

const subscriptions = new Map();

module.exports = { Subscription, subscriptions };


