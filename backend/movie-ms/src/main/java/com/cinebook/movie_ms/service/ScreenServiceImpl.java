package com.cinebook.movie_ms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cinebook.movie_ms.dto.ScreenDTO;
import com.cinebook.movie_ms.entity.Screen;
import com.cinebook.movie_ms.entity.Theatre;
import com.cinebook.movie_ms.exception.CineBookException;
import com.cinebook.movie_ms.repository.ScreenRepository;
import com.cinebook.movie_ms.repository.TheatreRepository;

@Service
@Transactional
public class ScreenServiceImpl implements ScreenService {

    @Autowired
    ScreenRepository screenRepository;

    @Autowired
    TheatreRepository theatreRepository;

    @Override
    public ScreenDTO addScreen(ScreenDTO screenDTO) throws CineBookException {
        // Validate theatreId presence
        if (screenDTO.getTheatreId() == null) {
            throw new CineBookException("THEATRE_NOT_FOUND");
        }

        // Validate Theatre existence
        Theatre theatre = theatreRepository.findById(screenDTO.getTheatreId())
                .orElseThrow(() -> new CineBookException("THEATRE_NOT_FOUND"));

        // Validate Theatre is active
        if (theatre.getIsActive() == null || !theatre.getIsActive()) {
            throw new CineBookException("THEATRE_INACTIVE");
        }

        // Validate maximum screens limit
        List<Screen> activeScreens = screenRepository.findByTheatreTheatreIdAndIsActiveTrue(theatre.getTheatreId());
        if (theatre.getTotalScreens() != null && activeScreens.size() >= theatre.getTotalScreens()) {
            throw new CineBookException("THEATRE_SCREENS_LIMIT_EXCEEDED");
        }

        // Validate Screen Name
        if (screenDTO.getScreenName() == null || screenDTO.getScreenName().trim().isEmpty()) {
            throw new CineBookException("INVALID_SCREEN_NAME");
        }

        // Validate Capacity (>= 20)
        if (screenDTO.getCapacity() == null || screenDTO.getCapacity() < 20) {
            throw new CineBookException("INVALID_CAPACITY");
        }

        // Validate Duplicate Screen Name in the same Theatre
        Optional<Screen> existing = screenRepository.findByScreenNameIgnoreCaseAndTheatreTheatreId(
                screenDTO.getScreenName(),
                theatre.getTheatreId()
        );

        if (existing.isPresent()) {
            throw new CineBookException("SCREEN_ALREADY_EXISTS");
        }

        Screen screen = screenDTO.toEntity();
        screen.setTheatre(theatre);
        screen.setIsActive(true);
        screen.setCreatedAt(LocalDateTime.now());
        screen.setUpdatedAt(LocalDateTime.now());

        Screen saved = screenRepository.save(screen);
        return saved.toDTO();
    }

    @Override
    public ScreenDTO updateScreen(Long screenId, ScreenDTO screenDTO) throws CineBookException {
        // Validate Screen exists
        Screen existingScreen = screenRepository.findById(screenId)
                .orElseThrow(() -> new CineBookException("SCREEN_NOT_FOUND"));

        // Prevent updating an inactive screen
        if (existingScreen.getIsActive() == null || !existingScreen.getIsActive()) {
            throw new CineBookException("SCREEN_ALREADY_DELETED");
        }

        // Validate Screen's Theatre exists and is active
        Theatre theatre = existingScreen.getTheatre();
        if (theatre == null) {
            throw new CineBookException("THEATRE_NOT_FOUND");
        }
        if (theatre.getIsActive() == null || !theatre.getIsActive()) {
            throw new CineBookException("THEATRE_INACTIVE");
        }

        // Validate Screen Name
        if (screenDTO.getScreenName() == null || screenDTO.getScreenName().trim().isEmpty()) {
            throw new CineBookException("INVALID_SCREEN_NAME");
        }

        // Validate Capacity (>= 20)
        if (screenDTO.getCapacity() == null || screenDTO.getCapacity() < 20) {
            throw new CineBookException("INVALID_CAPACITY");
        }

        // Validate Duplicate Screen Name in the same Theatre (excluding current screen)
        Optional<Screen> duplicate = screenRepository.findByScreenNameIgnoreCaseAndTheatreTheatreId(
                screenDTO.getScreenName(),
                theatre.getTheatreId()
        );

        if (duplicate.isPresent() && !duplicate.get().getScreenId().equals(screenId)) {
            throw new CineBookException("SCREEN_ALREADY_EXISTS");
        }

        existingScreen.setScreenName(screenDTO.getScreenName());
        existingScreen.setCapacity(screenDTO.getCapacity());
        existingScreen.setScreenType(screenDTO.getScreenType());
        existingScreen.setUpdatedAt(LocalDateTime.now());

        Screen updated = screenRepository.save(existingScreen);
        return updated.toDTO();
    }

    @Override
    public ScreenDTO getScreenById(Long screenId) throws CineBookException {
        Screen screen = screenRepository.findById(screenId)
                .orElseThrow(() -> new CineBookException("SCREEN_NOT_FOUND"));
        return screen.toDTO();
    }

    @Override
    public List<ScreenDTO> getAllScreens() throws CineBookException {
        return screenRepository.findByIsActiveTrue()
                .stream()
                .map(Screen::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ScreenDTO> getScreensByTheatre(Long theatreId) throws CineBookException {
        if (theatreId == null) {
            throw new CineBookException("THEATRE_NOT_FOUND");
        }

        // Validate Theatre existence
        Theatre theatre = theatreRepository.findById(theatreId)
                .orElseThrow(() -> new CineBookException("THEATRE_NOT_FOUND"));

        return screenRepository.findByTheatreTheatreIdAndIsActiveTrue(theatreId)
                .stream()
                .map(Screen::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public String deleteScreen(Long screenId) throws CineBookException {
        Screen screen = screenRepository.findById(screenId)
                .orElseThrow(() -> new CineBookException("SCREEN_NOT_FOUND"));

        if (screen.getIsActive() == null || !screen.getIsActive()) {
            throw new CineBookException("SCREEN_ALREADY_DELETED");
        }

        // Soft delete the screen
        screen.setIsActive(false);
        screen.setUpdatedAt(LocalDateTime.now());
        screenRepository.save(screen);

        return "Screen deleted successfully";
    }
}
