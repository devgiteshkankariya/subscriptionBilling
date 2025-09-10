const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env at project root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT,
  jwtSecret: process.env.JWT_SECRET ,
  logLevel: process.env.LOG_LEVEL || 'info',
  billingTickMs: parseInt(process.env.BILLING_TICK_MS || '60000', 10),
  groqApiUrl: process.env.GROQ_API_URL,
  groqApiKey: process.env.GROQ_API_KEY,
  groqModel: process.env.GROQ_MODEL,
};

module.exports = env;


