package com.cinebook.movie_ms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cinebook.movie_ms.dto.TheatreDTO;
import com.cinebook.movie_ms.entity.Theatre;
import com.cinebook.movie_ms.exception.CineBookException;
import com.cinebook.movie_ms.repository.TheatreRepository;

@Service
@Transactional
public class TheatreServiceImpl implements TheatreService {

    @Autowired
    TheatreRepository theatreRepository;

    @Override
    public TheatreDTO addTheatre(TheatreDTO theatreDTO) throws CineBookException {
        if (theatreDTO.getTheatreName() == null || theatreDTO.getTheatreName().trim().isEmpty()) {
            throw new CineBookException("INVALID_THEATRE_NAME");
        }
        if (theatreDTO.getAddress() == null || theatreDTO.getAddress().trim().isEmpty()) {
            throw new CineBookException("INVALID_ADDRESS");
        }
        if (theatreDTO.getCity() == null || theatreDTO.getCity().trim().isEmpty()) {
            throw new CineBookException("INVALID_CITY");
        }

        Optional<Theatre> existing = theatreRepository.findByTheatreNameIgnoreCaseAndAddressIgnoreCase(
                theatreDTO.getTheatreName(),
                theatreDTO.getAddress());

        if (existing.isPresent()) {
            throw new CineBookException("THEATRE_ALREADY_EXISTS");
        }

        Theatre theatre = theatreDTO.toEntity();
        theatre.setIsActive(true);
        theatre.setCreatedAt(LocalDateTime.now());
        theatre.setUpdatedAt(LocalDateTime.now());

        Theatre saved = theatreRepository.save(theatre);
        return saved.toDTO();
    }

    @Override
    public TheatreDTO updateTheatre(Long theatreId, TheatreDTO theatreDTO) throws CineBookException {
        Theatre existing = theatreRepository.findById(theatreId)
                .orElseThrow(() -> new CineBookException("THEATRE_NOT_FOUND"));

        if (existing.getIsActive() == null || !existing.getIsActive()) {
            throw new CineBookException("CANNOT_UPDATE_INACTIVE_THEATRE");
        }

        if (theatreDTO.getTheatreName() == null || theatreDTO.getTheatreName().trim().isEmpty()) {
            throw new CineBookException("INVALID_THEATRE_NAME");
        }
        if (theatreDTO.getAddress() == null || theatreDTO.getAddress().trim().isEmpty()) {
            throw new CineBookException("INVALID_ADDRESS");
        }
        if (theatreDTO.getCity() == null || theatreDTO.getCity().trim().isEmpty()) {
            throw new CineBookException("INVALID_CITY");
        }

        // Duplicate check (excluding current theatre)
        Optional<Theatre> duplicate = theatreRepository.findByTheatreNameIgnoreCaseAndAddressIgnoreCase(
                theatreDTO.getTheatreName(), 
                theatreDTO.getAddress()
        );

        if (duplicate.isPresent() && !duplicate.get().getTheatreId().equals(theatreId)) {
            throw new CineBookException("THEATRE_ALREADY_EXISTS");
        }

        existing.setTheatreName(theatreDTO.getTheatreName());
        existing.setAddress(theatreDTO.getAddress());
        existing.setCity(theatreDTO.getCity());
        existing.setState(theatreDTO.getState());
        existing.setPincode(theatreDTO.getPincode());
        existing.setTotalScreens(theatreDTO.getTotalScreens());
        if (theatreDTO.getIsActive() != null) {
            existing.setIsActive(theatreDTO.getIsActive());
        }
        existing.setUpdatedAt(LocalDateTime.now());

        Theatre updated = theatreRepository.save(existing);
        return updated.toDTO();
    }

    @Override
    public TheatreDTO getTheatreById(Long theatreId) throws CineBookException {
        Theatre theatre = theatreRepository.findById(theatreId)
                .orElseThrow(() -> new CineBookException("THEATRE_NOT_FOUND"));
        return theatre.toDTO();
    }

    @Override
    public List<TheatreDTO> getAllTheatres() throws CineBookException {
        return theatreRepository.findAll()
                .stream()
                .map(Theatre::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<TheatreDTO> getTheatresByCity(String city) throws CineBookException {
        if (city == null || city.trim().isEmpty()) {
            throw new CineBookException("INVALID_CITY");
        }

        return theatreRepository.findByCityIgnoreCaseAndIsActiveTrue(city)
                .stream()
                .map(Theatre::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<TheatreDTO> getTheatresByPincode(Integer pincode) throws CineBookException {
        if (pincode == null || String.valueOf(pincode).length() != 6) {
            throw new CineBookException("INVALID_PINCODE");
        }

        return theatreRepository.findByPincodeAndIsActiveTrue(pincode)
                .stream()
                .map(Theatre::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public String deleteTheatre(Long theatreId) throws CineBookException {
        Theatre theatre = theatreRepository.findById(theatreId)
                .orElseThrow(() -> new CineBookException("THEATRE_NOT_FOUND"));

        if (!theatre.getIsActive()) {
            throw new CineBookException("THEATRE_ALREADY_DELETED");
        }
        // Soft delete
        theatre.setIsActive(false);
        theatre.setUpdatedAt(LocalDateTime.now());
        theatreRepository.save(theatre);

        return "Theatre deleted successfully";
    }
}
