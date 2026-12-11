package com.cinebook.movie_ms.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cinebook.movie_ms.entity.Movie;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    List<Movie> findByLanguage(String language);

    List<Movie> findByGenre(String genre);

    List<Movie> findByTitleContainingIgnoreCase(String title);

    List<Movie> findByIsActiveTrue();
    Optional<Movie> findByTitleIgnoreCase(String title);
    Optional<Movie> findByTitleIgnoreCaseAndLanguageIgnoreCase(
        String title,
        String language);

}
