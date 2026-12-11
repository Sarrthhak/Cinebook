import axiosInstance from './axiosInstance';

export const movieService = {
  // Movies
  getAllMovies: () => axiosInstance.get('/cinebook/movies/getAllMovies'),
  getMovieById: (id: number) => axiosInstance.get(`/cinebook/movies/getMovieById/${id}`),
  createMovie: (data: any) => axiosInstance.post('/cinebook/movies/addMovie', data),
  updateMovie: (id: number, data: any) => axiosInstance.put(`/cinebook/movies/update/${id}`, data),
  deleteMovie: (id: number) => axiosInstance.delete(`/cinebook/movies/deleteMovie/${id}`),
  searchMovies: (title: string) => axiosInstance.get(`/cinebook/movies/search?title=${title}`),

  // Theatres
  getAllTheatres: () => axiosInstance.get('/cinebook/theatres/getAllTheatres'),
  getTheatreById: (id: number) => axiosInstance.get(`/cinebook/theatres/getTheatreById/${id}`),
  createTheatre: (data: any) => axiosInstance.post('/cinebook/theatres/addTheatre', data),
  updateTheatre: (id: number, data: any) => axiosInstance.put(`/cinebook/theatres/updateTheatre/${id}`, data),
  deleteTheatre: (id: number) => axiosInstance.delete(`/cinebook/theatres/deleteTheatre/${id}`),
  getTheatresByCity: (city: string) => axiosInstance.get(`/cinebook/theatres/getTheatresByCity/${city}`),

  // Screens
  getAllScreens: () => axiosInstance.get('/cinebook/screens/getAllScreens'),
  getScreensByTheatre: (theatreId: number) => axiosInstance.get(`/cinebook/screens/theatre/${theatreId}`),
  createScreen: (data: any) => axiosInstance.post('/cinebook/screens/addScreen', data),
  updateScreen: (id: number, data: any) => axiosInstance.put(`/cinebook/screens/updateScreen/${id}`, data),
  deleteScreen: (id: number) => axiosInstance.delete(`/cinebook/screens/deleteScreen/${id}`),

  // Shows
  getAllShows: () => axiosInstance.get('/cinebook/shows/getAllShows'),
  getShowById: (id: number) => axiosInstance.get(`/cinebook/shows/getShowById/${id}`),
  createShow: (data: any) => axiosInstance.post('/cinebook/shows/addShow', data),
  updateShow: (id: number, data: any) => axiosInstance.put(`/cinebook/shows/updateShow/${id}`, data),
  deleteShow: (id: number) => axiosInstance.delete(`/cinebook/shows/deleteShow/${id}`),
  getShowsByMovie: (movieId: number) => axiosInstance.get(`/cinebook/shows/getShowsByMovie/${movieId}`),
  getShowsByTheatre: (theatreId: number) => axiosInstance.get(`/cinebook/shows/getShowsByTheatre/${theatreId}`),
  getShowsByScreen: (screenId: number) => axiosInstance.get(`/cinebook/shows/getShowsByScreen/${screenId}`),
};
