package com.cinebook.movie_ms.service;

import java.util.List;

import com.cinebook.movie_ms.dto.TheatreDTO;
import com.cinebook.movie_ms.exception.CineBookException;

public interface TheatreService {
    
    TheatreDTO addTheatre(TheatreDTO theatreDTO) throws CineBookException;

    TheatreDTO updateTheatre(Long theatreId, TheatreDTO theatreDTO) throws CineBookException;

    TheatreDTO getTheatreById(Long theatreId) throws CineBookException;

    List<TheatreDTO> getAllTheatres() throws CineBookException;

    List<TheatreDTO> getTheatresByCity(String city) throws CineBookException;

    List<TheatreDTO> getTheatresByPincode(Integer pincode) throws CineBookException;

    String deleteTheatre(Long theatreId) throws CineBookException;
}
