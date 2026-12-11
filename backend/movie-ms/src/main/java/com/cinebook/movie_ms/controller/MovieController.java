package com.cinebook.movie_ms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.cinebook.movie_ms.dto.MovieDTO;
import com.cinebook.movie_ms.exception.CineBookException;
import com.cinebook.movie_ms.service.MovieService;

@RestController
@RequestMapping("/cinebook/movies")
public class MovieController {

    @Autowired
    private MovieService movieService;

    @PostMapping("/addMovie")
    public ResponseEntity<MovieDTO> addMovie(@RequestBody MovieDTO movieDTO) throws CineBookException {
        MovieDTO addedMovie = movieService.addMovie(movieDTO);
        return new ResponseEntity<>(addedMovie, HttpStatus.CREATED);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<MovieDTO> updateMovie(@PathVariable("id") Long id, @RequestBody MovieDTO movieDTO) throws CineBookException {
        MovieDTO updatedMovie = movieService.updateMovie(id, movieDTO);
        return ResponseEntity.ok(updatedMovie);
    }

    @GetMapping("/getAllMovies")
    public ResponseEntity<List<MovieDTO>> getAllMovies() throws CineBookException {
        List<MovieDTO> movies = movieService.getAllMovies();
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/getMovieById/{id}")
    public ResponseEntity<MovieDTO> getMovieById(@PathVariable("id") Long id) throws CineBookException {
        MovieDTO movie = movieService.getMovieById(id);
        return ResponseEntity.ok(movie);
    }

    @GetMapping("/search")
    public ResponseEntity<List<MovieDTO>> searchMovie(@RequestParam("title") String title) throws CineBookException {
        List<MovieDTO> movies = movieService.searchMovie(title);
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/getMoviesByGenre/{genre}")
    public ResponseEntity<List<MovieDTO>> getMoviesByGenre(@PathVariable("genre") String genre) throws CineBookException {
        List<MovieDTO> movies = movieService.getMoviesByGenre(genre);
        return ResponseEntity.ok(movies);
    }
    

    @GetMapping("/getMoviesByLanguage/{language}")
    public ResponseEntity<List<MovieDTO>> getMoviesByLanguage(@PathVariable("language") String language) throws CineBookException {
        List<MovieDTO> movies = movieService.getMoviesByLanguage(language);
        return ResponseEntity.ok(movies);
    }

    @DeleteMapping("deleteMovie/{id}")
    public ResponseEntity<String> deleteMovie(@PathVariable("id") Long id) throws CineBookException {
        String message = movieService.deleteMovie(id);
        return ResponseEntity.ok(message);
    }
}
