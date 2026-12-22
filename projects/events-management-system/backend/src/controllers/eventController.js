const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Helper: validate and normalize event input.
 * Returns { errors: string[], data: { title, description, date, location } }
 */
function validateEventInput(body) {
  const errors = [];
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  const dateRaw = body.date;

  if (!title) errors.push('Title is required.');
  if (!description) errors.push('Description is required.');
  if (!location) errors.push('Location is required.');
  if (!dateRaw) errors.push('Date is required.');

  let date = null;
  if (dateRaw) {
    const parsed = new Date(dateRaw);
    if (Number.isNaN(parsed.getTime())) {
      errors.push('Date must be a valid date.');
    } else {
      date = parsed;
    }
  }

  if (title.length > 150) errors.push('Title must be 150 characters or fewer.');
  if (location.length > 150) errors.push('Location must be 150 characters or fewer.');

  return { errors, data: { title, description, date, location } };
}

/**
 * GET /api/events
 * Public. Returns all events (newest/upcoming first by date).
 */
async function getAllEvents(req, res, next) {
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: 'asc' },
      include: {
        organizer: {
          select: { id: true, name: true },
        },
      },
    });

    return res.status(200).json(events);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/events/:id
 * Public. Returns a single event.
 */
async function getEventById(req, res, next) {
  try {
    const eventId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(eventId)) {
      return res.status(400).json({ error: 'Invalid event ID.' });
    }

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        organizer: {
          select: { id: true, name: true },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    return res.status(200).json(event);
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/events
 * Protected. Creates a new event owned by the logged-in user.
 */
async function createEvent(req, res, next) {
  try {
    const { errors, data } = validateEventInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    // IMPORTANT: organizerId comes from the authenticated user, NOT the request body.
    const event = await prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        date: data.date,
        location: data.location,
        organizerId: req.user.userId,
      },
      include: {
        organizer: {
          select: { id: true, name: true },
        },
      },
    });

    return res.status(201).json({
      message: 'Event created successfully.',
      event,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/events/:id
 * Protected. Updates an event only if the logged-in user is the owner.
 */
async function updateEvent(req, res, next) {
  try {
    const eventId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(eventId)) {
      return res.status(400).json({ error: 'Invalid event ID.' });
    }

    const existingEvent = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    // Ownership check on the backend.
    if (existingEvent.organizerId !== req.user.userId) {
      return res.status(403).json({ error: 'You are not allowed to update this event.' });
    }

    const { errors, data } = validateEventInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: {
        title: data.title,
        description: data.description,
        date: data.date,
        location: data.location,
      },
      include: {
        organizer: {
          select: { id: true, name: true },
        },
      },
    });

    return res.status(200).json({
      message: 'Event updated successfully.',
      event: updatedEvent,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/events/:id
 * Protected. Deletes an event only if the logged-in user is the owner.
 */
async function deleteEvent(req, res, next) {
  try {
    const eventId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(eventId)) {
      return res.status(400).json({ error: 'Invalid event ID.' });
    }

    const existingEvent = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    // Ownership check on the backend.
    if (existingEvent.organizerId !== req.user.userId) {
      return res.status(403).json({ error: 'You are not allowed to delete this event.' });
    }

    await prisma.event.delete({
      where: { id: eventId },
    });

    return res.status(200).json({ message: 'Event deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
