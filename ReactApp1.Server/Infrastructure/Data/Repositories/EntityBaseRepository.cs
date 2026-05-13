using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;
using Backend.Infrastructure.Data.Interfaces;
using Backend.Data;

namespace Backend.Infrastructure.Data.Repositories
{
    /// <summary>
    /// Generic base repository implementing the standard CRUD operations for entities.
    /// </summary>
    /// <typeparam name="T">The entity type.</typeparam>
    public class EntityBaseRepository<T> : IEntityBaseRepository<T> where T : class
    {
        protected readonly AppDbContext _context;

        /// <summary>
        /// Initializes a new instance of the <see cref="EntityBaseRepository{T}"/> class.
        /// </summary>
        /// <param name="context">The database context.</param>
        public EntityBaseRepository(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Retrieves all entities asynchronously, including navigation properties if specified.
        /// </summary>
        /// <param name="navigationProperties">Navigation properties to include in the query.</param>
        /// <returns>A collection of all entities.</returns>
        public async Task<IEnumerable<T>> GetAllAsync(params Expression<Func<T, object>>[] navigationProperties)
        {
            IQueryable<T> query = _context.Set<T>();
            query = navigationProperties.Aggregate(query, (current, includeProperty) => current.Include(includeProperty));
            return await query.ToListAsync();
        }

        /// <summary>
        /// Retrieves an entity by its identifier asynchronously, including navigation properties if specified.
        /// </summary>
        /// <param name="id">The identifier of the entity.</param>
        /// <param name="navigationProperties">Navigation properties to include in the query.</param>
        /// <returns>The entity if found; otherwise, null.</returns>
        public async Task<T?> GetByIdAsync(int id, params Expression<Func<T, object>>[] navigationProperties)
        {
            IQueryable<T> query = _context.Set<T>();
            query = navigationProperties.Aggregate(query, (current, includeProperty) => current.Include(includeProperty));
            
            // Using EF.Property to dynamically access "Id" property without requiring an interface constraint.
            // This assumes all entities managed by this repository have an integer primary key named "Id".
            return await query.FirstOrDefaultAsync(n => EF.Property<int>(n, "Id") == id);
        }

        /// <summary>
        /// Adds a new entity to the database and saves changes.
        /// </summary>
        /// <param name="entity">The entity to add.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        public async Task AddAsync(T entity)
        {
            await _context.Set<T>().AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        /// <summary>
        /// Updates an existing entity in the database and saves changes.
        /// </summary>
        /// <param name="entity">The entity to update.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        public async Task UpdateAsync(T entity)
        {
            _context.Set<T>().Update(entity);
            await _context.SaveChangesAsync();
        }

        /// <summary>
        /// Deletes an entity by its identifier asynchronously and saves changes.
        /// </summary>
        /// <param name="id">The identifier of the entity to delete.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        public async Task DeleteAsync(int id)
        {
            var entity = await _context.Set<T>().FindAsync(id);
            if (entity != null)
            {
                _context.Set<T>().Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}
