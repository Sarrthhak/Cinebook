package com.cinebook.movie_ms.service;

import java.time.LocalDate;
import java.util.List;

import com.cinebook.movie_ms.dto.ShowDTO;
import com.cinebook.movie_ms.exception.CineBookException;

public interface ShowService {
    ShowDTO addShow(ShowDTO showDTO) throws CineBookException;

    ShowDTO updateShow(Long showId, ShowDTO showDTO) throws CineBookException;

    ShowDTO getShowById(Long showId) throws CineBookException;

    List<ShowDTO> getAllShows() throws CineBookException;

    List<ShowDTO> getShowsByMovie(Long movieId) throws CineBookException;

    List<ShowDTO> getShowsByTheatre(Long theatreId) throws CineBookException;

    List<ShowDTO> getShowsByScreen(Long screenId) throws CineBookException;

    List<ShowDTO> getShowsByDate(LocalDate date) throws CineBookException;

    List<ShowDTO> searchShows(Long movieId, Long theatreId, LocalDate date)
            throws CineBookException;

    String deleteShow(Long showId) throws CineBookException;    

}
