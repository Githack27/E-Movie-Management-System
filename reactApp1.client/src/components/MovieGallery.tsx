import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { movieService, type Movie } from '../services/movieService';
import MovieCard from './MovieCard';
import './MovieGallery.css';

const MovieGallery: React.FC = () => {
  const { userEmail, logout } = useAuth();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const data = await movieService.getAll();
        setMovies(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch movies:', err);
        setError('Unable to load movies. Please check your connection or try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  if (loading) {
    return <div className="loading-container">Loading movie gallery...</div>;
  }

  if (error) {
    return <div className="loading-container" style={{ color: '#dc3545' }}>{error}</div>;
  }

  return (
    <div className="movie-gallery-container">
      <header className="gallery-header">
        <h2 className="header-logo">E-Movie</h2>
        <div className="header-actions">
          <span className="user-email">Welcome, {userEmail}</span>
          <button onClick={logout} className="logout-link">
            Logout
          </button>
        </div>
      </header>

      <h1 className="gallery-title">Movie Catalog</h1>
      {movies.length === 0 ? (
        <div className="loading-container">No movies available at the moment.</div>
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

export default MovieGallery;
