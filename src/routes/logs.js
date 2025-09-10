const express = require('express');
const { logs } = require('../middleware/logger');
const { verifyJWT } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyJWT, (req, res) => {
  return res.json({ logs });
});

module.exports = router;


