const jwt = require('jsonwebtoken');

/**
 * Middleware that requires a valid JWT in the Authorization header.
 * Expected format: "Authorization: Bearer <token>"
 *
 * On success, attaches the decoded payload to req.user and calls next().
 * On failure, responds with 401 and a clear error message.
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please log in.' });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Please log in.' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // Server is misconfigured; do not leak details.
    return res.status(500).json({ error: 'Server configuration error.' });
  }

  try {
    const decoded = jwt.verify(token, secret);
    // Attach only the fields we trust/use.
    req.user = {
      userId: decoded.userId,
      name: decoded.name,
    };
    return next();
  } catch (err) {
    // Covers invalid signature, malformed token, and expired token (TokenExpiredError).
    return res.status(401).json({ error: 'Please log in.' });
  }
}

module.exports = requireAuth;
