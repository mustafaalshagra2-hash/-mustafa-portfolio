import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteEvent, getEventById } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

function formatDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Date not available';
  return date.toLocaleString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, userId } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadEvent() {
      try {
        setLoading(true);
        setError('');
        const data = await getEventById(id);
        if (isMounted) {
          setEvent(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load event.');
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
  }, [id]);

  // Determine ownership on the client for UI purposes only.
  // The backend enforces the real ownership check.
  const isOwner =
    isAuthenticated && event && typeof userId === 'number' && event.organizerId === userId;

  const handleDelete = async () => {
    setDeleteError('');
    const confirmed = window.confirm('Are you sure you want to delete this event? This cannot be undone.');
    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await deleteEvent(id);
      navigate('/', { replace: true });
    } catch (err) {
      if (err.status === 401) {
        setDeleteError('Your session has expired. Please log in again.');
      } else {
        setDeleteError(err.message || 'Failed to delete the event.');
      }
    } finally {
      setIsDeleting(false);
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

  if (error) {
    return (
      <div className="section">
        <div className="container narrow">
          <div className="alert alert-error" role="alert">{error}</div>
          <p style={{ marginTop: '1rem' }}>
            <Link to="/" className="link">← Back to events</Link>
          </p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="section">
        <div className="container narrow">
          <p className="status-message">Event not found.</p>
          <Link to="/" className="link">← Back to events</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container narrow">
        <p className="breadcrumb">
          <Link to="/" className="link">Events</Link> <span className="breadcrumb-sep">/</span> <span>Details</span>
        </p>

        <div className="detail-card">
          <p className="eyebrow">Event</p>
          <h1 className="detail-title">{event.title}</h1>

          <div className="detail-meta">
            <div className="detail-meta-item">
              <span className="meta-label">Date &amp; time</span>
              <span className="meta-value">{formatDate(event.date)}</span>
            </div>
            <div className="detail-meta-item">
              <span className="meta-label">Location</span>
              <span className="meta-value">{event.location}</span>
            </div>
            <div className="detail-meta-item">
              <span className="meta-label">Organizer</span>
              <span className="meta-value">{event.organizer ? event.organizer.name : 'Unknown'}</span>
            </div>
          </div>

          <div className="detail-description">
            <h2 className="detail-section-title">About this event</h2>
            <p className="detail-description-text">{event.description}</p>
          </div>

          {deleteError && <div className="alert alert-error" role="alert">{deleteError}</div>}

          <div className="detail-actions">
            <Link to="/" className="btn btn-secondary">Back to events</Link>

            {isOwner && (
              <div className="detail-owner-actions">
                <Link to={`/events/${event.id}/edit`} className="btn btn-primary">
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            )}
          </div>

          {isAuthenticated && !isOwner && (
            <p className="detail-note">You can only edit or delete events you created.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventDetailsPage;
