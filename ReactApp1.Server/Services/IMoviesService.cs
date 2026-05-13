using Backend.Data.Entities;
using Backend.Infrastructure.Data.Interfaces;
using Backend.Models;

namespace Backend.Services
{
    /// <summary>
    /// Interface for Movie Catalog business logic service, extending the generic repository.
    /// </summary>
    public interface IMoviesService : IEntityBaseRepository<Movie>
    {
        /// <summary>
        /// Retrieves a movie by its identifier, including related Cinema, Producer, and Actors (Cast) details.
        /// </summary>
        /// <param name="id">The movie identifier.</param>
        /// <returns>The movie if found; otherwise, null.</returns>
        Task<Movie?> GetMovieByIdAsync(int id);

        /// <summary>
        /// Retrieves all movies including related Cinema and Producer details.
        /// </summary>
        /// <param name="searchTerm">Optional search term to filter movies by title or description.</param>
        /// <returns>A collection of movies.</returns>
        Task<IEnumerable<Movie>> GetAllMoviesAsync(string? searchTerm = null);

        /// <summary>
        /// Adds a new movie to the catalog including its many-to-many relationships.
        /// </summary>
        /// <param name="data">The movie view model data.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        Task AddNewMovieAsync(NewMovieVM data);

        /// <summary>
        /// Gets all dropdown values for movie creation (Actors, Cinemas, Producers).
        /// </summary>
        /// <returns>Movie dropdown view model.</returns>
        Task<MovieDropdownsVM> GetNewMovieDropdownsValues();
    }
}
