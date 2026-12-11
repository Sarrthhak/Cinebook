package com.cinebook.movie_ms.service;

import java.util.List;

import com.cinebook.movie_ms.dto.ScreenDTO;
import com.cinebook.movie_ms.exception.CineBookException;


public interface ScreenService {
    ScreenDTO addScreen(ScreenDTO screenDTO) throws CineBookException;

    ScreenDTO updateScreen(Long screenId, ScreenDTO screenDTO) throws CineBookException;

    ScreenDTO getScreenById(Long screenId) throws CineBookException;

    List<ScreenDTO> getAllScreens() throws CineBookException;

    List<ScreenDTO> getScreensByTheatre(Long theatreId) throws CineBookException;

    String deleteScreen(Long screenId) throws CineBookException;
}
