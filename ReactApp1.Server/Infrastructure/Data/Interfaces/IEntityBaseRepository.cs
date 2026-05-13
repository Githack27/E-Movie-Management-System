using System.Linq.Expressions;

namespace Backend.Infrastructure.Data.Interfaces
{
    /// <summary>
    /// Generic repository interface defining standard asynchronous CRUD operations.
    /// </summary>
    /// <typeparam name="T">The entity type.</typeparam>
    public interface IEntityBaseRepository<T> where T : class
    {
        /// <summary>
        /// Retrieves all entities of type T asynchronously, supporting optional eager loading of navigation properties.
        /// </summary>
        /// <param name="navigationProperties">Expressions representing the navigation properties to include.</param>
        /// <returns>A collection of entities.</returns>
        Task<IEnumerable<T>> GetAllAsync(params Expression<Func<T, object>>[] navigationProperties);

        /// <summary>
        /// Retrieves a single entity by its identifier asynchronously, supporting optional eager loading of navigation properties.
        /// </summary>
        /// <param name="id">The entity identifier.</param>
        /// <param name="navigationProperties">Expressions representing the navigation properties to include.</param>
        /// <returns>The entity if found; otherwise, null.</returns>
        Task<T?> GetByIdAsync(int id, params Expression<Func<T, object>>[] navigationProperties);

        /// <summary>
        /// Adds a new entity to the data store asynchronously.
        /// </summary>
        /// <param name="entity">The entity to add.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        Task AddAsync(T entity);

        /// <summary>
        /// Updates an existing entity in the data store asynchronously.
        /// </summary>
        /// <param name="entity">The entity to update.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        Task UpdateAsync(T entity);

        /// <summary>
        /// Deletes an entity from the data store by its identifier asynchronously.
        /// </summary>
        /// <param name="id">The entity identifier.</param>
        /// <returns>A task representing the asynchronous operation.</returns>
        Task DeleteAsync(int id);
    }
}
