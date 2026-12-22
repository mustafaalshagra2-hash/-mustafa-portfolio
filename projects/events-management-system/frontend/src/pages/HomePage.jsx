import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard.jsx';
import { getEvents } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

function HomePage() {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      try {
        setLoading(true);
        setError('');
        const data = await getEvents();
        if (isMounted) {
          setEvents(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load events.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadEvents();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <p className="eyebrow">Discover & organize</p>
          <h1 className="hero-title">Find your next event.</h1>
          <p className="hero-subtitle">
            Browse upcoming events around campus and beyond. Create an account to publish and
            manage your own events.
          </p>
          <div className="hero-actions">
            <a href="#events" className="btn btn-primary">Browse Events</a>
            {isAuthenticated ? (
              <Link to="/events/new" className="btn btn-secondary">Create an Event</Link>
            ) : (
              <Link to="/register" className="btn btn-secondary">Get Started</Link>
            )}
          </div>
        </div>
      </section>

      <section className="section" id="events">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">Upcoming</p>
              <h2 className="section-title">Available Events</h2>
            </div>
            <p className="section-count">
              {!loading && !error ? `${events.length} event${events.length === 1 ? '' : 's'}` : ''}
            </p>
          </div>

          {loading && <p className="status-message">Loading events...</p>}

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && events.length === 0 && (
            <div className="empty-state">
              <h3>No events yet</h3>
              <p>Be the first to create an event and share it with others.</p>
              {isAuthenticated ? (
                <Link to="/events/new" className="btn btn-primary">Create the first event</Link>
              ) : (
                <Link to="/register" className="btn btn-primary">Register to create an event</Link>
              )}
            </div>
          )}

          {!loading && !error && events.length > 0 && (
            <div className="events-grid">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">Transparency</p>
              <h2 className="section-title">Privacy Notice</h2>
            </div>
          </div>

          <div className="privacy-grid">
            <div className="privacy-card">
              <h3>What data is collected</h3>
              <ul>
                <li>Name</li>
                <li>Email address</li>
                <li>Password (stored as a secure hash, not in plain text)</li>
                <li>Event information you create (title, description, date, location)</li>
              </ul>
            </div>
            <div className="privacy-card">
              <h3>Why it is collected</h3>
              <ul>
                <li>To create and manage user accounts</li>
                <li>To authenticate users</li>
                <li>To allow users to create and manage their own events</li>
              </ul>
            </div>
            <div className="privacy-card">
              <h3>How long it is retained</h3>
              <ul>
                <li>Account information is retained while the account remains active.</li>
                <li>Event information is retained while the event or account remains active.</li>
                <li>Data can be deleted when it is no longer needed, subject to applicable requirements.</li>
              </ul>
            </div>
          </div>

          <p className="privacy-footnote">
            This student project does not collect unnecessary personal information such as home
            address, religion, birth date, or phone number.
          </p>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
