import React from 'react';
import { useParams, Link } from 'react-router-dom';

const CinemaProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="container" style={{ padding: '20px' }}>
      <div className="d-flex justify-content-between align-items-center">
        <h2>Cinema Profile</h2>
        <Link to="/" className="btn btn-outline-secondary">Back to Movies</Link>
      </div>
      <hr />
      <div className="row">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <img 
              src="https://via.placeholder.com/300x200?text=Cinema+Logo" 
              alt="Cinema" 
              className="card-img-top"
            />
            <div className="card-body">
              <h5 className="card-title text-center">Cinema Logo</h5>
            </div>
          </div>
        </div>
        <div className="col-md-8">
          <div className="card shadow-sm p-4">
            <h3>Placeholder Cinema Details</h3>
            <p className="text-muted">Internal ID: {id}</p>
            <p><strong>Description:</strong> This is a placeholder description for cinema with ID {id}. Full details will be loaded from the database in the next phase of development.</p>
            <p><strong>Location:</strong> Placeholder address and map.</p>
            <p><strong>Screenings:</strong> List of currently showing movies in this cinema.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CinemaProfile;