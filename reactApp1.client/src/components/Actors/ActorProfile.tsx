import React from 'react';
import { useParams, Link } from 'react-router-dom';

const ActorProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="container" style={{ padding: '20px' }}>
      <div className="d-flex justify-content-between align-items-center">
        <h2>Actor Profile</h2>
        <Link to="/" className="btn btn-outline-secondary">Back to Movies</Link>
      </div>
      <hr />
      <div className="row">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <img 
              src="https://via.placeholder.com/300x400?text=Actor+Photo" 
              alt="Actor" 
              className="card-img-top"
            />
            <div className="card-body">
              <h5 className="card-title text-center">Actor Photo</h5>
            </div>
          </div>
        </div>
        <div className="col-md-8">
          <div className="card shadow-sm p-4">
            <h3>Placeholder Actor Details</h3>
            <p className="text-muted">Internal ID: {id}</p>
            <p><strong>Biography:</strong> This is a placeholder biography for actor with ID {id}. Full details will be loaded from the database in the next phase of development.</p>
            <p><strong>Awards:</strong> Placeholder awards list.</p>
            <p><strong>Movies:</strong> List of movies this actor appeared in (to be implemented).</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActorProfile;