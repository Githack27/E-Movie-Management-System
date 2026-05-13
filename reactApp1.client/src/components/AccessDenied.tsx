import React from 'react';
import { Link } from 'react-router-dom';

const AccessDenied: React.FC = () => {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1 style={{ color: '#d32f2f' }}>Access Denied</h1>
      <p>You do not have permission to view this page.</p>
      <Link to="/" style={{ color: '#1976d2', textDecoration: 'underline' }}>
        Return to Home
      </Link>
    </div>
  );
};

export default AccessDenied;
