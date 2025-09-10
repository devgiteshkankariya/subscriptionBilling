function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateSubscriptionPayload(body) {
  const errors = [];
  const allowedIntervals = ['daily', 'monthly', 'every5min','weekly','every1min'];

  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Body must be an object'] };
  }

  // donorId
  if (!isNonEmptyString(body.donorId)) {
    errors.push('donorId must be a non-empty string');
  }

  // amount
  if (typeof body.amount !== 'number' || !Number.isFinite(body.amount) || body.amount <= 0) {
    errors.push('amount must be a number greater than 0');
  }

  // currency
  if (!isNonEmptyString(body.currency)) {
    errors.push('currency must be a non-empty string');
  }

  // interval
  if (!isNonEmptyString(body.interval) || !allowedIntervals.includes(body.interval)) {
    errors.push(`interval must be one of: ${allowedIntervals.join(', ')}`);
  }

  // campaignDescription
  if (typeof body.campaignDescription !== 'undefined' && typeof body.campaignDescription !== 'string') {
    errors.push('campaignDescription must be a string');
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { isNonEmptyString, validateSubscriptionPayload };


