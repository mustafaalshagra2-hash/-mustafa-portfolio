/**
 * Central Express error handler.
 * Keeps responses simple and avoids leaking stack traces or secrets.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('Server error:', err.message);

  // Prisma "record not found" error (just in case it bubbles up).
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Resource not found.' });
  }

  // Prisma unique constraint violation (e.g., duplicate email).
  if (err.code === 'P2002') {
    return res.status(400).json({ error: 'A record with this value already exists.' });
  }

  const status = err.statusCode || 500;
  const message = status === 500 ? 'Something went wrong. Please try again.' : err.message;

  return res.status(status).json({ error: message });
}

module.exports = errorHandler;
