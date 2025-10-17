import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="section-container text-center">
      <h1 className="page-title">Page Not Found</h1>
      <p className="muted">The page you are looking for does not exist.</p>
      <Link to="/" className="link-inline">Go back home</Link>
    </div>
  );
};

export default NotFound;