// Load environment variables from .env when running with node --env-file support
// or when dotenv is used as a fallback.
try {
  // dotenv is optional when using `node --env-file=.env`, but harmless if present.
  require('dotenv').config();
} catch (err) {
  // If dotenv is not installed, we rely on Node's --env-file flag.
}

const app = require('./app');

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.warn(
    'Warning: JWT_SECRET is not set. Authentication will fail until you set it in backend/.env.'
  );
}

if (!process.env.DATABASE_URL) {
  console.warn(
    'Warning: DATABASE_URL is not set. Database operations will fail until you set it in backend/.env.'
  );
}

app.listen(PORT, () => {
  console.log(`Events Management System API is running on http://localhost:${PORT}`);
});
