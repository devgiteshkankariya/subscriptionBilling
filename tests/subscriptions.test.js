const request = require('supertest');
const { expect } = require('chai');
const sinon = require('sinon');
const app = require('../src/index');
const { generateTagsAndSummary } = require('../src/services/llm');
const { subscriptions } = require('../src/models/subscription');
const { transactions } = require('../src/models/transaction');
const { startBillingSimulation } = require('../src/services/billing');

async function signupAndLogin(email, password) {
  await request(app).post('/auth/signup').send({ email, password });
  const login = await request(app).post('/auth/login').send({ email, password });
  return login.body.token;
}

function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe('Subscriptions API', () => {
  let token;
  let llmStub;

  before(async () => {
    llmStub = sinon.stub(require('../src/services/llm'), 'generateTagsAndSummary').resolves({
      tags: ['test'],
      summary: 'mock summary',
    });
    token = await signupAndLogin('user@example.com', 'password');
  });

  after(() => {
    if (llmStub) llmStub.restore();
  });

  beforeEach(() => {
    // Reset stores before each test
    subscriptions.clear();
    transactions.length = 0;
  });

  it('GET /subscriptions requires auth', async () => {
    const res = await request(app).get('/subscriptions');
    expect(res.status).to.equal(401);
  });

  it('POST /subscriptions -> 201 and includes tags & summary', async () => {
    const body = {
      donorId: 'donor1',
      amount: 5,
      currency: 'USD',
      interval: 'daily',
      campaignDescription: 'Help kids learn',
    };
    const res = await request(app)
      .post('/subscriptions')
      .set(authHeader(token))
      .send(body);
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('subscription');
    expect(res.body.subscription).to.include({ donorId: 'donor1', amount: 5, currency: 'USD' });
    expect(res.body.subscription).to.have.property('tags');
  });

  it('DELETE /subscriptions/:donorId -> deactivates subscription', async () => {
    // Create first
    await request(app)
      .post('/subscriptions')
      .set(authHeader(token))
      .send({ donorId: 'donor2', amount: 10, currency: 'USD', interval: 'daily', campaignDescription: 'desc' });

    const res = await request(app)
      .delete('/subscriptions/donor2')
      .set(authHeader(token));
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('message');
    expect(subscriptions.get('donor2').active).to.equal(false);
  });

  it('GET /subscriptions -> returns only active subscriptions', async () => {
    // Create active and inactive
    await request(app)
      .post('/subscriptions')
      .set(authHeader(token))
      .send({ donorId: 'donorA', amount: 10, currency: 'USD', interval: 'daily', campaignDescription: 'desc' });
    await request(app)
      .post('/subscriptions')
      .set(authHeader(token))
      .send({ donorId: 'donorB', amount: 10, currency: 'USD', interval: 'daily', campaignDescription: 'desc' });
    await request(app)
      .delete('/subscriptions/donorB')
      .set(authHeader(token));

    const res = await request(app).get('/subscriptions').set(authHeader(token));
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('subscriptions');
    expect(res.body.subscriptions).to.be.an('array');
    const ids = res.body.subscriptions.map((s) => s.donorId);
    expect(ids).to.include('donorA');
    expect(ids).to.not.include('donorB');
  });

  it('Billing tick charges due subscriptions and creates transactions', async () => {
    // Create a subscription whose last charge was long ago
    await request(app)
      .post('/subscriptions')
      .set(authHeader(token))
      .send({ donorId: 'donorC', amount: 15, currency: 'USD', interval: 'daily', campaignDescription: 'desc' });

    const sub = subscriptions.get('donorC');
    sub.lastChargedAt = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000); // 2 days ago
    subscriptions.set('donorC', sub);

    const id = startBillingSimulation(5);
    await sleep(50);
    clearInterval(id);

    expect(transactions.length).to.be.greaterThan(0);
    const hasDonor = transactions.some((t) => t.donorId === 'donorC');
    expect(hasDonor).to.equal(true);
  });
});


