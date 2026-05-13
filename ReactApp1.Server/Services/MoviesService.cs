using Microsoft.EntityFrameworkCore;

using Backend.Data.Entities;
using Backend.Infrastructure.Data.Interfaces;
using Backend.Infrastructure.Data.Repositories;
using Backend.Data;
using Backend.Models;

namespace Backend.Services
{
    /// <summary>
    /// Implementation of the Movie Catalog business logic service.
    /// </summary>
    public class MoviesService : EntityBaseRepository<Movie>, IMoviesService
    {
        /// <summary>
        /// Initializes a new instance of the <see cref="MoviesService"/> class.
        /// </summary>
        /// <param name="context">The database context.</param>
        public MoviesService(AppDbContext context) : base(context)
        {
        }

        /// <summary>
        /// Retrieves a movie by its identifier, including related Cinema and Producer details.
        /// </summary>
        /// <param name="id">The movie identifier.</param>
        /// <returns>The movie if found; otherwise, null.</returns>
        public async Task<Movie?> GetMovieByIdAsync(int id)
        {
            return await _context.Movies
                .Include(m => m.Cinema)
                .Include(m => m.Producer)
                .Include(m => m.Actors_Movies).ThenInclude(am => am.Actor)
                .FirstOrDefaultAsync(n => n.Id == id);
        }

        /// <summary>
        /// Retrieves all movies including related Cinema and Producer details.
        /// </summary>
        /// <param name="searchTerm">Optional search term to filter movies by title or description.</param>
        /// <returns>A collection of movies.</returns>
        public async Task<IEnumerable<Movie>> GetAllMoviesAsync(string? searchTerm = null)
        {            IQueryable<Movie> query = _context.Movies
                .Include(m => m.Cinema)
                .Include(m => m.Producer);

            if (!string.IsNullOrEmpty(searchTerm))
            {                query = query.Where(n => EF.Functions.ILike(n.Name, $"%{searchTerm}%") || 
                                       EF.Functions.ILike(n.Description, $"%{searchTerm}%"));
            }

            return await query.ToListAsync();
        }

        /// <summary>
        /// Adds a new movie to the catalog including its many-to-many relationships.
        /// </summary>
        /// <param name="data">The movie view model data.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        public async Task AddNewMovieAsync(NewMovieVM data)
        {
            var newMovie = new Movie()
            {
                Name = data.Title,
                Description = data.Description,
                Price = data.Price,
                ImageURL = data.ImageURL,
                CinemaId = data.CinemaId,
                StartDate = data.StartDate,
                EndDate = data.EndDate,
                MovieCategory = data.MovieCategory,
                ProducerId = data.ProducerId
            };
            await _context.Movies.AddAsync(newMovie);
            await _context.SaveChangesAsync();

            // Add Movie Actors
            foreach (var actorId in data.ActorIds)
            {
                var newActorMovie = new Actor_Movie()
                {
                    MovieId = newMovie.Id,
                    ActorId = actorId
                };
                await _context.Actors_Movies.AddAsync(newActorMovie);
            }
            await _context.SaveChangesAsync();
        }

        /// <summary>
        /// Gets all dropdown values for movie creation (Actors, Cinemas, Producers).
        /// </summary>
        /// <returns>Movie dropdown view model.</returns>
        public async Task<MovieDropdownsVM> GetNewMovieDropdownsValues()
        {
            var response = new MovieDropdownsVM()
            {
                Actors = await _context.Actors.OrderBy(n => n.FullName).ToListAsync(),
                Cinemas = await _context.Cinemas.OrderBy(n => n.Name).ToListAsync(),
                Producers = await _context.Producers.OrderBy(n => n.FullName).ToListAsync()
            };

            return response;
        }
    }
}
