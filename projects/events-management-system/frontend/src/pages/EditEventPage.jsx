import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getEventById, updateEvent } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Convert an ISO date string to a value suitable for <input type="datetime-local">
function toLocalDateTimeValue(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userId } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadEvent() {
      try {
        setLoading(true);
        setLoadError('');
        const event = await getEventById(id);
        if (!isMounted) return;

        setFormData({
          title: event.title || '',
          description: event.description || '',
          date: toLocalDateTimeValue(event.date),
          location: event.location || '',
        });

        // Client-side ownership hint. The backend still enforces the real check.
        const owner = typeof userId === 'number' && event.organizerId === userId;
        setIsOwner(Boolean(owner));
      } catch (err) {
        if (isMounted) {
          setLoadError(err.message || 'Failed to load event.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadEvent();
    return () => {
      isMounted = false;
    };
  }, [id, userName]);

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
      await updateEvent(id, { title, description, date, location });
      navigate(`/events/${id}`);
    } catch (err) {
      if (err.status === 401) {
        setError('Your session has expired. Please log in again.');
      } else if (err.status === 403) {
        setError('You are not allowed to update this event. Only the organizer can edit it.');
      } else {
        setError(err.message || 'Failed to update event.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="section">
        <div className="container narrow">
          <p className="status-message">Loading event...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="section">
        <div className="container narrow">
          <div className="alert alert-error" role="alert">{loadError}</div>
          <p style={{ marginTop: '1rem' }}>
            <Link to="/" className="link">← Back to events</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container narrow">
        <div className="page-header">
          <p className="eyebrow">Edit event</p>
          <h1 className="page-title">Update your event</h1>
          <p className="page-subtitle">Make changes to the event details below.</p>
        </div>

        {!isOwner && (
          <div className="alert alert-warning" role="status">
            You may not be the organizer of this event. If you try to save changes, the server
            will reject the request.
          </div>
        )}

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
                  required
                  maxLength={150}
                />
              </div>
            </div>

            <div className="form-actions">
              <Link to={`/events/${id}`} className="btn btn-secondary">Cancel</Link>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditEventPage;
