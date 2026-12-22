import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Navbar() {
  const { isAuthenticated, userName, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="Events Management System home">
          <span className="brand-mark">EMS</span>
          <span className="brand-name">Events Management System</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Events
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to="/events/new"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Create Event
              </NavLink>
              <span className="nav-user" title="Logged in user">
                Hi, {userName}
              </span>
              <button type="button" className="btn btn-secondary btn-small" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary btn-small">
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
