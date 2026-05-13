import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { movieService, type Movie } from '../services/movieService';
import { useNavigate } from 'react-router-dom';
import MovieCard from './MovieCard';
import './MovieCatalog.css';

const MovieCatalog: React.FC = () => {
  const { userEmail, logout, isAdmin } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const fetchMovies = useCallback(async (search?: string) => {
    try {
      setLoading(true);
      const data = await movieService.getAll(search);
      setMovies(data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch movies:', err);
      setError('Unable to load movies. Please check your connection or try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchMovies(searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, fetchMovies]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  if (loading && searchTerm === '') {
    return <div className="loading-container">Loading movie catalog...</div>;
  }

  return (
    <div className="movie-gallery-container">
      <header className="gallery-header">
        <h2 className="header-logo">E-Movie</h2>
        <div className="header-actions">
          <span className="user-email">Welcome, {userEmail}</span>
          {isAdmin && (
            <button onClick={() => navigate('/admin/users')} className="header-btn admin-btn">
              Admin
            </button>
          )}
          <button onClick={() => navigate('/orders')} className="header-btn">
            Orders
          </button>
          <button onClick={() => navigate('/cart')} className="header-btn cart-btn">
            Cart {cart && cart.count > 0 && <span className="cart-count">({cart.count})</span>}
          </button>
          <button onClick={logout} className="logout-link">
            Logout
          </button>
        </div>
      </header>

      <div className="catalog-search-section">
        <h1 className="gallery-title">Movie Catalog</h1>
        <div className="search-bar-container">
          <input
            type="text"
            placeholder="Search for movies..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
      </div>

      {error ? (
        <div className="loading-container" style={{ color: '#dc3545' }}>{error}</div>
      ) : movies.length === 0 ? (
        <div className="empty-state">
          <h3>No results found</h3>
          <p>We couldn't find any movies matching "{searchTerm}".</p>
        </div>
      ) : (
        <div className="movies-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MovieCatalog;
