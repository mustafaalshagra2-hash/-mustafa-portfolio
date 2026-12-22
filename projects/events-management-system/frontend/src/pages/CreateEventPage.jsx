import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createEvent } from '../services/api.js';

function toLocalDateTimeValue(date = new Date()) {
  // Format a Date as YYYY-MM-DDTHH:mm for datetime-local inputs (local time).
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function CreateEventPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: toLocalDateTimeValue(),
    location: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const title = formData.title.trim();
    const description = formData.description.trim();
    const location = formData.location.trim();
    const date = formData.date;

    if (!title || !description || !location || !date) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setIsSubmitting(true);
      const data = await createEvent({ title, description, date, location });
      const newEvent = data.event;
      if (newEvent && newEvent.id) {
        navigate(`/events/${newEvent.id}`);
      } else {
        navigate('/');
      }
    } catch (err) {
      if (err.status === 401) {
        setError('Your session has expired. Please log in again.');
      } else {
        setError(err.message || 'Failed to create event.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="section">
      <div className="container narrow">
        <div className="page-header">
          <p className="eyebrow">New event</p>
          <h1 className="page-title">Create an event</h1>
          <p className="page-subtitle">Share the details so others can find and attend.</p>
        </div>

        <div className="form-card">
          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} className="form" noValidate>
            <div className="form-group">
              <label htmlFor="title">Event title</label>
              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Career Fair 2026"
                required
                maxLength={150}
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe what the event is about, who should attend, and any important details."
                rows={5}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date">Date and time</label>
                <input
                  id="date"
                  name="date"
                  type="datetime-local"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Main Hall, Building A"
                  required
                  maxLength={150}
                />
              </div>
            </div>

            <div className="form-actions">
              <Link to="/" className="btn btn-secondary">Cancel</Link>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Creating...' : 'Create event'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateEventPage;
