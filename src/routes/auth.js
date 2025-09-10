const express = require('express');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

const router = express.Router();

// In-memory user store: email -> { email, passwordHash }
const users = new Map();

router.post('/signup', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  if (users.has(email)) {
    return res.status(409).json({ error: 'User already exists' });
  }
  // Minimal demo hashing (NOT secure): store plain text for demo only.
  users.set(email, { email, passwordHash: password });
  return res.status(201).json({ message: 'User created' });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  const user = users.get(email);
  if (!user || user.passwordHash !== password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ sub: email, role: 'user' }, env.jwtSecret, { expiresIn: '1h' });
  return res.json({ token });
});

module.exports = router;


