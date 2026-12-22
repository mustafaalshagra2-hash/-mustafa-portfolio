const express = require('express');
const {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// Public routes (no login required).
router.get('/', getAllEvents);
router.get('/:id', getEventById);

// Protected routes (JWT required).
router.post('/', requireAuth, createEvent);
router.put('/:id', requireAuth, updateEvent);
router.delete('/:id', requireAuth, deleteEvent);

module.exports = router;
