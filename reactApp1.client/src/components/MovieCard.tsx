import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Movie } from '../services/movieService';
import './MovieCatalog.css';

interface MovieCardProps {
  movie: Movie;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  const navigate = useNavigate();
  const getStatusBadge = () => {
    const now = new Date();
    const startDate = new Date(movie.startDate);
    const endDate = new Date(movie.endDate);

    if (now < startDate) {
      return { text: 'UPCOMING', className: 'badge-upcoming' };
    } else if (now >= startDate && now <= endDate) {
      return { text: 'AVAILABLE', className: 'badge-available' };
    } else {
      return { text: 'EXPIRED', className: 'badge-expired' };
    }
  };

  const badge = getStatusBadge();

  return (
    <div className="movie-card">
      <div className="movie-image-container">
        <img src={movie.imageURL} alt={movie.name} className="movie-image" />
        <span className={`status-badge ${badge.className}`}>{badge.text}</span>
      </div>
      <div className="movie-content">
        <h3 className="movie-title">{movie.name}</h3>
        <p className="movie-description">{movie.description}</p>
        <div className="movie-footer">
          <span className="movie-price">${movie.price.toFixed(2)}</span>
          <button 
            className="view-details-btn" 
            onClick={() => navigate(`/movies/${movie.id}`)}
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
