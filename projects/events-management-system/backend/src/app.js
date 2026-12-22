const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Allow the frontend dev server to call the API.
// For a small student project we allow the common Vite origin by default.
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin,
  })
);

// Parse JSON request bodies.
app.use(express.json());

// Simple health check route.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API routes.
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);

// Handle unknown API routes.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Central error handler (must be last).
app.use(errorHandler);

module.exports = app;
