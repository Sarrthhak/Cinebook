package com.cinebook.movie_ms.service;

import java.util.List;

import com.cinebook.movie_ms.dto.MovieDTO;
import com.cinebook.movie_ms.exception.CineBookException;

public interface MovieService {
    MovieDTO addMovie(MovieDTO movieDTO) throws CineBookException;

    MovieDTO updateMovie(Long movieId, MovieDTO movieDTO) throws CineBookException;

    MovieDTO getMovieById(Long movieId) throws CineBookException;

    List<MovieDTO> getAllMovies() throws CineBookException;

    List<MovieDTO> getMoviesByGenre(String genre) throws CineBookException;

    List<MovieDTO> getMoviesByLanguage(String language) throws CineBookException;

    List<MovieDTO> searchMovie(String title) throws CineBookException;

    String deleteMovie(Long movieId) throws CineBookException;
}
