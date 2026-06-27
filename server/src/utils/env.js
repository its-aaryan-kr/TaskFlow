export const validateEnv = () => {
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]?.trim());

  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    console.error('Copy server/.env.example to server/.env and fill in the values.');
    process.exit(1);
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    console.warn('GEMINI_API_KEY is not set. AI estimate suggestions will use local heuristics.');
  }
};
