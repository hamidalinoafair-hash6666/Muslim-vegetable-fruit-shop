import dotenv from 'dotenv';

// Load .env before server/auth and server/db initialize, overriding container-wrapped vars
// (does not remove runtime-injected keys like GEMINI_API_KEY that are absent from .env).
const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
);

if (!IS_SERVERLESS) {
  dotenv.config({ override: true });
}

