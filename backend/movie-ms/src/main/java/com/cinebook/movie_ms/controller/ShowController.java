package com.cinebook.movie_ms.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.cinebook.movie_ms.dto.ShowDTO;
import com.cinebook.movie_ms.exception.CineBookException;
import com.cinebook.movie_ms.service.ShowService;

@RestController
@RequestMapping("/cinebook/shows")
public class ShowController {

    @Autowired
    private ShowService showService;

    @PostMapping("/addShow")
    public ResponseEntity<ShowDTO> addShow(@RequestBody ShowDTO showDTO) throws CineBookException {
        ShowDTO addedShow = showService.addShow(showDTO);
        return new ResponseEntity<>(addedShow, HttpStatus.CREATED);
    }

    @PutMapping("/updateShow/{id}")
    public ResponseEntity<ShowDTO> updateShow(@PathVariable("id") Long id, @RequestBody ShowDTO showDTO) throws CineBookException {
        ShowDTO updatedShow = showService.updateShow(id, showDTO);
        return ResponseEntity.ok(updatedShow);
    }

    @GetMapping("/getAllShows")
    public ResponseEntity<List<ShowDTO>> getAllShows() throws CineBookException {
        List<ShowDTO> shows = showService.getAllShows();
        return ResponseEntity.ok(shows);
    }

    @GetMapping("/getShowById/{id}")
    public ResponseEntity<ShowDTO> getShowById(@PathVariable("id") Long id) throws CineBookException {
        ShowDTO show = showService.getShowById(id);
        return ResponseEntity.ok(show);
    }

    @GetMapping("/getShowsByMovie/{movieId}")
    public ResponseEntity<List<ShowDTO>> getShowsByMovie(@PathVariable("movieId") Long movieId) throws CineBookException {
        List<ShowDTO> shows = showService.getShowsByMovie(movieId);
        return ResponseEntity.ok(shows);
    }

    @GetMapping("/getShowsByTheatre/{theatreId}")
    public ResponseEntity<List<ShowDTO>> getShowsByTheatre(@PathVariable("theatreId") Long theatreId) throws CineBookException {
        List<ShowDTO> shows = showService.getShowsByTheatre(theatreId);
        return ResponseEntity.ok(shows);
    }

    @GetMapping("/getShowsByScreen/{screenId}")
    public ResponseEntity<List<ShowDTO>> getShowsByScreen(@PathVariable("screenId") Long screenId) throws CineBookException {
        List<ShowDTO> shows = showService.getShowsByScreen(screenId);
        return ResponseEntity.ok(shows);
    }

    @GetMapping("/getShowsByDate/{date}")
    public ResponseEntity<List<ShowDTO>> getShowsByDate(
            @PathVariable("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) throws CineBookException {
        List<ShowDTO> shows = showService.getShowsByDate(date);
        return ResponseEntity.ok(shows);
    }

    @GetMapping("/search")
    public ResponseEntity<List<ShowDTO>> searchShows(
            @RequestParam(value = "movieId", required = false) Long movieId,
            @RequestParam(value = "theatreId", required = false) Long theatreId,
            @RequestParam(value = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) throws CineBookException {
        List<ShowDTO> shows = showService.searchShows(movieId, theatreId, date);
        return ResponseEntity.ok(shows);
    }

    @DeleteMapping("/deleteShow/{id}")
    public ResponseEntity<String> deleteShow(@PathVariable("id") Long id) throws CineBookException {
        String message = showService.deleteShow(id);
        return ResponseEntity.ok(message);
    }
}
