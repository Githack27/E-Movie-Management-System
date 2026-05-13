import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { movieService, type Movie, MovieCategory } from '../services/movieService';
import { useCart } from '../hooks/useCart';
import './MovieDetails.css';

const MovieDetails: React.FC = () => {
  const { id: routeId } = useParams<{ id: string }>();
  const id = parseInt(routeId || '0');
  const navigate = useNavigate();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    if (!movie) return;
    try {
      setIsAdding(true);
      await addItem(movie.id, 1);
      alert('Movie added to cart!');
    } catch (err) {
      console.error('Failed to add to cart:', err);
      alert('Failed to add to cart.');
    } finally {
      setIsAdding(false);
    }
  };

  const fetchMovieDetails = useCallback(async () => {
    try {
      setLoading(true);
      const data = await movieService.getById(id);
      setMovie(data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch movie details:', err);
      setError('Unable to load movie details. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMovieDetails();
  }, [fetchMovieDetails]);

  const getCategoryName = (category: number) => {
    return Object.keys(MovieCategory).find(
      key => MovieCategory[key as keyof typeof MovieCategory] === category
    ) || 'Unknown';
  };

  const getStatus = () => {
    if (!movie) return null;
    const now = new Date();
    const start = new Date(movie.startDate);
    const end = new Date(movie.endDate);

    if (now < start) return 'UPCOMING';
    if (now >= start && now <= end) return 'AVAILABLE';
    return 'EXPIRED';
  };

  if (loading) {
    return <div className="loading-container">Loading movie details...</div>;
  }

    if (error || !movie) {
      return (
        <div className="error-container">
          <h3>Error</h3>
          <p>{error || 'Movie not found'}</p>
          <button onClick={() => navigate('/')} className="back-button">Back to Catalog</button>
        </div>
      );
    }

  return (
    <div className="movie-details-container">
      <button onClick={() => navigate('/')} className="back-button">
        &larr; Back to Catalog
      </button>
      
      <div className="movie-details-card">
        <div className="movie-poster-section">
          <img src={movie.imageURL} alt={movie.name} />
        </div>
        
        <div className="movie-info-section">
          <div className="movie-metadata">
            <span className="badge badge-category">{getCategoryName(movie.movieCategory)}</span>
            <span className={`badge badge-status status-${getStatus()?.toLowerCase()}`}>
              {getStatus()}
            </span>
          </div>
          
          <h1 className="movie-title">{movie.name}</h1>
          <p className="movie-description">{movie.description}</p>
          
          <div className="movie-stats">
            <div className="stat-item">
              <h4>Cinema</h4>
              <p>
                {movie.cinema ? (
                  <Link to={`/cinemas/${movie.cinemaId}`} className="entity-link">
                    {movie.cinema.name}
                  </Link>
                ) : (
                  'Not specified'
                )}
              </p>
            </div>
            
            <div className="stat-item">
              <h4>Producer</h4>
              <p>
                {movie.producer ? (
                  <Link to={`/producers/${movie.producerId}`} className="entity-link">
                    {movie.producer.fullName}
                  </Link>
                ) : (
                  'Not specified'
                )}
              </p>
            </div>
            
            <div className="stat-item">
              <h4>Price</h4>
              <p>${movie.price.toFixed(2)}</p>
            </div>
            
            <div className="stat-item">
              <h4>Dates</h4>
              <p>
                {new Date(movie.startDate).toLocaleDateString()} - {new Date(movie.endDate).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          <div className="cast-section">
            <h3>Cast</h3>
            {movie.actors_Movies && movie.actors_Movies.length > 0 ? (
              <div className="cast-grid">
                {movie.actors_Movies.map((am) => (
                  <div key={am.actorId} className="cast-item">
                    <img src={am.actor.profilePictureURL} alt={am.actor.fullName} />
                    <Link to={`/actors/${am.actorId}`} className="cast-name">
                      {am.actor.fullName}
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p>No cast information available.</p>
            )}
          </div>

          <div className="action-section">
            <button 
              className="add-to-cart-btn" 
              disabled={getStatus() === 'EXPIRED' || isAdding}
              onClick={handleAddToCart}
            >
              {isAdding ? 'Adding...' : getStatus() === 'EXPIRED' ? 'Not Available' : `Add to Cart - $${movie.price.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
