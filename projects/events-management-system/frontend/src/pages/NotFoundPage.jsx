import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="section">
      <div className="container narrow">
        <div className="not-found">
          <p className="eyebrow">404</p>
          <h1 className="page-title">Page not found</h1>
          <p className="page-subtitle">
            The page you are looking for doesn&apos;t exist or may have been moved.
          </p>
          <Link to="/" className="btn btn-primary">Go to homepage</Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
