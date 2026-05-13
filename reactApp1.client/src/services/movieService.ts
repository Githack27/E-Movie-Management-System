import api from '../api/api';

export const MovieCategory = {
  Action: 1,
  Comedy: 2,
  Drama: 3,
  Documentary: 4,
  Cartoon: 5,
  Horror: 6
} as const;

export type MovieCategory = (typeof MovieCategory)[keyof typeof MovieCategory];

export interface Movie {
  id: number;
  name: string;
  description: string;
  price: number;
  imageURL: string;
  startDate: string;
  endDate: string;
  movieCategory: MovieCategory;
  cinemaId: number;
  producerId: number;
  cinema?: Cinema;
  producer?: Producer;
  actors_Movies?: ActorMovie[];
}

export interface ActorMovie {
  movieId: number;
  actorId: number;
  actor: Actor;
}

export interface NewMovieVM {
  title: string;
  description: string;
  price: number;
  imageURL: string;
  startDate: string;
  endDate: string;
  movieCategory: MovieCategory;
  actorIds: number[];
  cinemaId: number;
  producerId: number;
}

export interface Actor {
  id: number;
  profilePictureURL: string;
  fullName: string;
  bio: string;
}

export interface Cinema {
  id: number;
  logo: string;
  name: string;
  description: string;
}

export interface Producer {
  id: number;
  profilePictureURL: string;
  fullName: string;
  bio: string;
}

export interface MovieDropdowns {
  actors: Actor[];
  cinemas: Cinema[];
  producers: Producer[];
}

export const movieService = {
  getAll: async (searchTerm?: string): Promise<Movie[]> => {
    const response = await api.get<Movie[]>('/movies', {
      params: { searchTerm }
    });
    return response.data;
  },

  getById: async (id: number): Promise<Movie> => {
    const response = await api.get<Movie>(`/movies/${id}`);
    return response.data;
  },

  getDropdownData: async (): Promise<MovieDropdowns> => {
    const response = await api.get<MovieDropdowns>('/movies/dropdowns');
    return response.data;
  },

  create: async (movie: NewMovieVM): Promise<void> => {
    await api.post('/movies', movie);
  }
};
