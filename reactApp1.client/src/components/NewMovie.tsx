import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { movieService, MovieCategory } from '../services/movieService';
import type { MovieDropdowns, NewMovieVM } from '../services/movieService';
import './NewMovie.css';

const schema = yup.object().shape({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
  price: yup.number().positive('Price must be positive').required('Price is required'),
  imageURL: yup.string().url('Invalid URL').required('Poster URL is required'),
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().required('End date is required'),
  movieCategory: yup.number().oneOf(Object.values(MovieCategory) as number[], 'Category is required').required(),
  cinemaId: yup.number().required('Cinema is required'),
  producerId: yup.number().required('Producer is required'),
  actorIds: yup.array().of(yup.number().required()).min(1, 'Select at least one actor').required()
});

const NewMovie = () => {
  const [dropdownData, setDropdownData] = useState<MovieDropdowns | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm<NewMovieVM>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      actorIds: []
    }
  });

  const posterURL = watch('imageURL');
  const selectedActorIds = watch('actorIds') || [];

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const data = await movieService.getDropdownData();
        setDropdownData(data);
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
        setMessage({ type: 'error', text: 'Failed to load dropdown data' });
      } finally {
        setLoading(false);
      }
    };

    fetchDropdownData();
  }, []);

  const onSubmit = async (data: NewMovieVM) => {
    setSubmitting(true);
    setMessage(null);
    try {
      await movieService.create(data);
      setMessage({ type: 'success', text: 'Movie created successfully!' });
      reset();
    } catch (error: any) {
      console.error('Error creating movie:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to create movie' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleActorToggle = (actorId: number) => {
    const currentIds = [...selectedActorIds];
    const index = currentIds.indexOf(actorId);
    if (index === -1) {
      currentIds.push(actorId);
    } else {
      currentIds.splice(index, 1);
    }
    setValue('actorIds', currentIds, { shouldValidate: true });
  };

  if (loading) return <div className="loading">Loading form data...</div>;

  return (
    <div className="new-movie-container">
      <h2>Create a New Movie</h2>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
      
      <form onSubmit={handleSubmit(onSubmit)} className="movie-form">
        <div className="form-row">
          <div className="form-column">
            <div className="form-group">
              <label>Title</label>
              <input {...register('title')} placeholder="Enter title" />
              {errors.title && <span className="error">{errors.title.message}</span>}
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea {...register('description')} rows={4} placeholder="Enter description" />
              {errors.description && <span className="error">{errors.description.message}</span>}
            </div>

            <div className="form-group">
              <label>Price ($)</label>
              <input type="number" step="0.01" {...register('price')} />
              {errors.price && <span className="error">{errors.price.message}</span>}
            </div>

            <div className="form-group">
              <label>Movie Category</label>
              <select {...register('movieCategory')}>
                <option value="">Select a category</option>
                {Object.keys(MovieCategory).map(key => (
                  <option key={key} value={MovieCategory[key as keyof typeof MovieCategory]}>
                    {key}
                  </option>
                ))}
              </select>
              {errors.movieCategory && <span className="error">{errors.movieCategory.message}</span>}
            </div>
          </div>

          <div className="form-column">
            <div className="form-group">
              <label>Start Date</label>
              <input type="date" {...register('startDate')} />
              {errors.startDate && <span className="error">{errors.startDate.message}</span>}
            </div>

            <div className="form-group">
              <label>End Date</label>
              <input type="date" {...register('endDate')} />
              {errors.endDate && <span className="error">{errors.endDate.message}</span>}
            </div>

            <div className="form-group">
              <label>Cinema</label>
              <select {...register('cinemaId')}>
                <option value="">Select a cinema</option>
                {dropdownData?.cinemas.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.cinemaId && <span className="error">{errors.cinemaId.message}</span>}
            </div>

            <div className="form-group">
              <label>Producer</label>
              <select {...register('producerId')}>
                <option value="">Select a producer</option>
                {dropdownData?.producers.map(p => (
                  <option key={p.id} value={p.id}>{p.fullName}</option>
                ))}
              </select>
              {errors.producerId && <span className="error">{errors.producerId.message}</span>}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>Poster URL</label>
          <input {...register('imageURL')} placeholder="Enter image URL" />
          {errors.imageURL && <span className="error">{errors.imageURL.message}</span>}
          {posterURL && (
            <div className="poster-preview">
              <p>Preview:</p>
              <img src={posterURL} alt="Movie Poster Preview" />
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Select Actors</label>
          <div className="actors-selection-grid">
            {dropdownData?.actors.map(actor => (
              <div 
                key={actor.id} 
                className={`actor-item ${selectedActorIds.includes(actor.id) ? 'selected' : ''}`}
                onClick={() => handleActorToggle(actor.id)}
              >
                <img src={actor.profilePictureURL} alt={actor.fullName} />
                <span>{actor.fullName}</span>
              </div>
            ))}
          </div>
          {errors.actorIds && <span className="error">{errors.actorIds.message}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" disabled={submitting} className="btn-submit">
            {submitting ? 'Creating...' : 'Create Movie'}
          </button>
          <button type="button" onClick={() => reset()} disabled={submitting} className="btn-reset">
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewMovie;
