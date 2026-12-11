package com.cinebook.movie_ms.service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.cinebook.movie_ms.dto.MovieDTO;
import com.cinebook.movie_ms.entity.Movie;
import com.cinebook.movie_ms.exception.CineBookException;
import com.cinebook.movie_ms.repository.MovieRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class MovieServiceImpl implements MovieService {

    @Autowired
    MovieRepository movieRepository;

    @Override
    public MovieDTO addMovie(MovieDTO movieDTO) throws CineBookException {
        // Validate title
        if (movieDTO.getTitle() == null || movieDTO.getTitle().trim().isEmpty()) {
            throw new CineBookException("INVALID_TITLE");
        }

        // Validate genre
        if (movieDTO.getGenre() == null || movieDTO.getGenre().trim().isEmpty()) {
            throw new CineBookException("INVALID_GENRE");
        }

        // Validate language
        if (movieDTO.getLanguage() == null || movieDTO.getLanguage().trim().isEmpty()) {
            throw new CineBookException("INVALID_LANGUAGE");
        }

        Optional<Movie> movie = movieRepository
                .findByTitleIgnoreCaseAndLanguageIgnoreCase(
                        movieDTO.getTitle(),
                        movieDTO.getLanguage());

        if (movie.isPresent()) {
            throw new CineBookException("MOVIE_ALREADY_EXISTS");
        }

        if (movieDTO.getDuration() <= 0) {
            throw new CineBookException("INVALID_DURATION");
        }

        if (movieDTO.getReleaseDate() == null) {
            throw new CineBookException("INVALID_RELEASE_DATE");
        }

        Movie movieSave = movieDTO.toEntity();
        movieSave.setIsActive(true);
        movieRepository.save(movieSave);
        return movieSave.toDTO();
    }

    @Override
    public MovieDTO updateMovie(Long movieId, MovieDTO movieDTO) throws CineBookException {
        Movie existingMovie = movieRepository.findById(movieId)
                .orElseThrow(() -> new CineBookException("MOVIE_NOT_FOUND"));

        // Prevent updating an inactive movie
        if (existingMovie.getIsActive() == null || !existingMovie.getIsActive()) {
            throw new CineBookException("CANNOT_UPDATE_INACTIVE_MOVIE");
        }

        // Validate title
        if (movieDTO.getTitle() == null || movieDTO.getTitle().trim().isEmpty()) {
            throw new CineBookException("INVALID_TITLE");
        }

        // Validate genre
        if (movieDTO.getGenre() == null || movieDTO.getGenre().trim().isEmpty()) {
            throw new CineBookException("INVALID_GENRE");
        }

        // Validate language
        if (movieDTO.getLanguage() == null || movieDTO.getLanguage().trim().isEmpty()) {
            throw new CineBookException("INVALID_LANGUAGE");
        }

        // Check duplicate title and language (excluding current movie)
        Optional<Movie> duplicate = movieRepository
                .findByTitleIgnoreCaseAndLanguageIgnoreCase(
                        movieDTO.getTitle(),
                        movieDTO.getLanguage());

        if (duplicate.isPresent() && !duplicate.get().getMovieId().equals(movieId)) {
            throw new CineBookException("MOVIE_ALREADY_EXISTS");
        }

        existingMovie.setTitle(movieDTO.getTitle());
        existingMovie.setDescription(movieDTO.getDescription());
        existingMovie.setGenre(movieDTO.getGenre());
        existingMovie.setLanguage(movieDTO.getLanguage());
        existingMovie.setDuration(movieDTO.getDuration());
        existingMovie.setCertificate(movieDTO.getCertificate());
        existingMovie.setReleaseDate(movieDTO.getReleaseDate());
        existingMovie.setPosterUrl(movieDTO.getPosterUrl());
        existingMovie.setIsActive(movieDTO.getIsActive());

        Movie updatedMovie = movieRepository.save(existingMovie);
        return updatedMovie.toDTO();
    }

    @Override
    public MovieDTO getMovieById(Long movieId) throws CineBookException {
        Movie movie = movieRepository.findById(movieId)
                .orElseThrow(() -> new CineBookException("MOVIE_NOT_FOUND"));
        return movie.toDTO();
    }

    @Override
    public List<MovieDTO> getAllMovies() throws CineBookException {
        return movieRepository.findByIsActiveTrue()
                .stream()
                .map(Movie::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<MovieDTO> getMoviesByGenre(String genre) throws CineBookException {
        // Validate genre input
        if (genre == null || genre.trim().isEmpty()) {
            throw new CineBookException("INVALID_GENRE");
        }

        return movieRepository.findByGenre(genre)
                .stream()
                .map(Movie::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<MovieDTO> getMoviesByLanguage(String language) throws CineBookException {
        // Validate language input
        if (language == null || language.trim().isEmpty()) {
            throw new CineBookException("INVALID_LANGUAGE");
        }

        return movieRepository.findByLanguage(language)
                .stream()
                .map(Movie::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<MovieDTO> searchMovie(String title) throws CineBookException {
        if (title == null || title.trim().isEmpty()) {
            throw new CineBookException("INVALID_TITLE");
        }

        return movieRepository.findByTitleContainingIgnoreCase(title)
                .stream()
                .map(Movie::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public String deleteMovie(Long movieId) throws CineBookException {
        Movie movie = movieRepository.findById(movieId)
                .orElseThrow(() -> new CineBookException("MOVIE_NOT_FOUND"));

        // Soft delete the movie
        movie.setIsActive(false);
        movieRepository.save(movie);

        return "Movie deleted successfully";
    }

}
