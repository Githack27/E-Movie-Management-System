using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Backend.Services;
using Backend.Data.Entities;
using Backend.Models;

namespace Backend.Controllers
{
    /// <summary>
    /// Controller for managing movie catalog operations.
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class MoviesController : ControllerBase
    {
        private readonly IMoviesService _service;

        /// <summary>
        /// Initializes a new instance of the <see cref="MoviesController"/> class.
        /// </summary>
        /// <param name="service">The movies service.</param>
        public MoviesController(IMoviesService service)
        {
            _service = service;
        }

        /// <summary>
        /// Gets movies from the catalog including related details, with optional keyword filtering.
        /// </summary>
        /// <param name="searchTerm">The optional search term to filter results.</param>
        /// <returns>A list of filtered movies.</returns>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Movie>>> GetAll([FromQuery] string? searchTerm = null)
        {            var movies = await _service.GetAllMoviesAsync(searchTerm);
            return Ok(movies);        }

        /// <summary>
        /// Gets a specific movie by identifier including Actors (Cast), Cinema, and Producer details.
        /// </summary>
        /// <param name="id">The movie identifier.</param>
        /// <returns>The movie if found; otherwise, not found.</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<Movie>> GetById(int id)
        {
            var movie = await _service.GetMovieByIdAsync(id);
            if (movie == null)
            {                return NotFound();
            }
            return Ok(movie);
        }

        /// <summary>
        /// Adds a new movie to the catalog.
        /// </summary>
        /// <param name="movie">The movie creation model.</param>
        /// <returns>An action result indicating success or failure.</returns>
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] NewMovieVM movie)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            await _service.AddNewMovieAsync(movie);
            return StatusCode(201);
        }

        /// <summary>
        /// Gets movie creation dropdown values.
        /// </summary>
        /// <returns>Movie dropdown values.</returns>
        [Authorize(Roles = "Admin")]
        [HttpGet("dropdowns")]
        public async Task<ActionResult<MovieDropdownsVM>> GetDropdownValues()
        {
            var dropdowns = await _service.GetNewMovieDropdownsValues();
            return Ok(dropdowns);
        }
    }
}
