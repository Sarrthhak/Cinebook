package com.cinebook.movie_ms.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cinebook.movie_ms.dto.ShowDTO;
import com.cinebook.movie_ms.entity.Movie;
import com.cinebook.movie_ms.entity.Screen;
import com.cinebook.movie_ms.entity.Show;
import com.cinebook.movie_ms.entity.ShowSeat;
import com.cinebook.movie_ms.entity.SeatStatus;
import com.cinebook.movie_ms.entity.Theatre;
import com.cinebook.movie_ms.exception.CineBookException;
import com.cinebook.movie_ms.repository.MovieRepository;
import com.cinebook.movie_ms.repository.ScreenRepository;
import com.cinebook.movie_ms.repository.ShowRepository;
import com.cinebook.movie_ms.repository.ShowSeatRepository;
import com.cinebook.movie_ms.repository.TheatreRepository;

@Service
@Transactional
public class ShowServiceImpl implements ShowService {

    @Autowired
    private ShowRepository showRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private TheatreRepository theatreRepository;

    @Autowired
    private ScreenRepository screenRepository;

    @Autowired
    private ShowSeatRepository showSeatRepository;

    @Override
    public ShowDTO addShow(ShowDTO showDTO) throws CineBookException {
        // Validate Movie existence and status
        Movie movie = movieRepository.findById(showDTO.getMovieId())
                .orElseThrow(() -> new CineBookException("MOVIE_NOT_FOUND"));
        if (movie.getIsActive() == null || !movie.getIsActive()) {
            throw new CineBookException("MOVIE_INACTIVE");
        }

        // Validate Screen existence and status
        Screen screen = screenRepository.findById(showDTO.getScreenId())
                .orElseThrow(() -> new CineBookException("SCREEN_NOT_FOUND"));
        if (screen.getIsActive() == null || !screen.getIsActive()) {
            throw new CineBookException("SCREEN_INACTIVE");
        }

        // Validate Screen's Theatre is active
        Theatre theatre = screen.getTheatre();
        if (theatre == null || theatre.getIsActive() == null || !theatre.getIsActive()) {
            throw new CineBookException("THEATRE_INACTIVE");
        }

        // Validate parameters
        if (showDTO.getShowDate() == null) {
            throw new CineBookException("INVALID_SHOW_DATE");
        }
        if (showDTO.getShowTime() == null) {
            throw new CineBookException("INVALID_SHOW_TIME");
        }
        if (showDTO.getTicketPrice() == null || showDTO.getTicketPrice() <= 0) {
            throw new CineBookException("INVALID_TICKET_PRICE");
        }

        // Validate Show is not scheduled in the past
        LocalDateTime showDateTime = LocalDateTime.of(showDTO.getShowDate(), showDTO.getShowTime());
        if (showDateTime.isBefore(LocalDateTime.now())) {
            throw new CineBookException("SHOW_CANNOT_BE_IN_PAST");
        }

        // Overlap Detection
        LocalTime startTime = showDTO.getShowTime();
        LocalTime endTimeWithCooling = startTime.plusMinutes(movie.getDuration()).plusMinutes(20);

        List<Show> existingShows = showRepository.findByScreenScreenIdAndShowDate(
                screen.getScreenId(), 
                showDTO.getShowDate()
        );

        for (Show existingShow : existingShows) {
            LocalTime extStart = existingShow.getShowTime();
            LocalTime extEndWithCooling = extStart.plusMinutes(existingShow.getMovie().getDuration()).plusMinutes(20);

            // Overlap condition: (StartA < EndB) && (StartB < EndA)
            if (startTime.isBefore(extEndWithCooling) && extStart.isBefore(endTimeWithCooling)) {
                throw new CineBookException("SHOW_OVERLAP");
            }
        }

        // Save Show
        Show show = new Show();
        show.setMovie(movie);
        show.setScreen(screen);
        show.setShowDate(showDTO.getShowDate());
        show.setShowTime(showDTO.getShowTime());
        show.setTicketPrice(showDTO.getTicketPrice());
        Show savedShow = showRepository.save(show);

        // Seat Generation based on screen capacity
        int capacity = screen.getCapacity();
        int seatsPerRow = 10;
        for (int i = 0; i < capacity; i++) {
            char row = (char) ('A' + (i / seatsPerRow));
            int number = (i % seatsPerRow) + 1;
            String seatNumber = String.format("%c%d", row, number);

            ShowSeat seat = new ShowSeat();
            seat.setShow(savedShow);
            seat.setSeatNumber(seatNumber);
            seat.setStatus(SeatStatus.AVAILABLE);
            showSeatRepository.save(seat);
        }

        return savedShow.toDTO();
    }

    @Override
    public ShowDTO updateShow(Long showId, ShowDTO showDTO) throws CineBookException {
        // Validate Show existence
        Show existingShow = showRepository.findById(showId)
                .orElseThrow(() -> new CineBookException("SHOW_NOT_FOUND"));

        // Validate Movie existence and status
        Movie movie = movieRepository.findById(showDTO.getMovieId())
                .orElseThrow(() -> new CineBookException("MOVIE_NOT_FOUND"));
        if (movie.getIsActive() == null || !movie.getIsActive()) {
            throw new CineBookException("MOVIE_INACTIVE");
        }

        // Validate Screen existence and status
        Screen screen = screenRepository.findById(showDTO.getScreenId())
                .orElseThrow(() -> new CineBookException("SCREEN_NOT_FOUND"));
        if (screen.getIsActive() == null || !screen.getIsActive()) {
            throw new CineBookException("SCREEN_INACTIVE");
        }

        // Validate Screen's Theatre is active
        Theatre theatre = screen.getTheatre();
        if (theatre == null || theatre.getIsActive() == null || !theatre.getIsActive()) {
            throw new CineBookException("THEATRE_INACTIVE");
        }

        // Validate Show is not scheduled in the past
        LocalDateTime showDateTime = LocalDateTime.of(showDTO.getShowDate(), showDTO.getShowTime());
        if (showDateTime.isBefore(LocalDateTime.now())) {
            throw new CineBookException("SHOW_CANNOT_BE_IN_PAST");
        }

        // Overlap Detection
        LocalTime startTime = showDTO.getShowTime();
        LocalTime endTimeWithCooling = startTime.plusMinutes(movie.getDuration()).plusMinutes(20);

        List<Show> existingShows = showRepository.findByScreenScreenIdAndShowDate(
                screen.getScreenId(), 
                showDTO.getShowDate()
        );

        for (Show existingShowItem : existingShows) {
            // Exclude current show
            if (existingShowItem.getShowId().equals(showId)) {
                continue;
            }

            LocalTime extStart = existingShowItem.getShowTime();
            LocalTime extEndWithCooling = extStart.plusMinutes(existingShowItem.getMovie().getDuration()).plusMinutes(20);

            if (startTime.isBefore(extEndWithCooling) && extStart.isBefore(endTimeWithCooling)) {
                throw new CineBookException("SHOW_OVERLAP");
            }
        }

        // If screen changed, delete old seats and generate new ones
        if (!existingShow.getScreen().getScreenId().equals(screen.getScreenId())) {
            List<ShowSeat> oldSeats = showSeatRepository.findByShowShowId(showId);
            showSeatRepository.deleteAll(oldSeats);

            int capacity = screen.getCapacity();
            int seatsPerRow = 10;
            for (int i = 0; i < capacity; i++) {
                char row = (char) ('A' + (i / seatsPerRow));
                int number = (i % seatsPerRow) + 1;
                String seatNumber = String.format("%c%d", row, number);

                ShowSeat seat = new ShowSeat();
                seat.setShow(existingShow);
                seat.setSeatNumber(seatNumber);
                seat.setStatus(SeatStatus.AVAILABLE);
                showSeatRepository.save(seat);
            }
        }

        existingShow.setMovie(movie);
        existingShow.setScreen(screen);
        existingShow.setShowDate(showDTO.getShowDate());
        existingShow.setShowTime(showDTO.getShowTime());
        existingShow.setTicketPrice(showDTO.getTicketPrice());

        Show updated = showRepository.save(existingShow);
        return updated.toDTO();
    }

    @Override
    public ShowDTO getShowById(Long showId) throws CineBookException {
        Show show = showRepository.findById(showId)
                .orElseThrow(() -> new CineBookException("SHOW_NOT_FOUND"));
        return show.toDTO();
    }

    @Override
    public List<ShowDTO> getAllShows() throws CineBookException {
        return showRepository.findAll()
                .stream()
                .map(Show::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ShowDTO> getShowsByMovie(Long movieId) throws CineBookException {
        return showRepository.findByMovieMovieId(movieId)
                .stream()
                .map(Show::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ShowDTO> getShowsByScreen(Long screenId) throws CineBookException {
        return showRepository.findByScreenScreenId(screenId)
                .stream()
                .map(Show::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ShowDTO> getShowsByTheatre(Long theatreId) throws CineBookException {
        return showRepository.findByScreenTheatreTheatreId(theatreId)
                .stream()
                .map(Show::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ShowDTO> getShowsByDate(LocalDate showDate) throws CineBookException {
        if (showDate == null) {
            throw new CineBookException("INVALID_SHOW_DATE");
        }
        return showRepository.findByShowDate(showDate)
                .stream()
                .map(Show::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public String deleteShow(Long showId) throws CineBookException {
        Show show = showRepository.findById(showId)
                .orElseThrow(() -> new CineBookException("SHOW_NOT_FOUND"));

        // Delete associated show seats first
        List<ShowSeat> seats = showSeatRepository.findByShowShowId(showId);
        showSeatRepository.deleteAll(seats);

        // Delete show
        showRepository.delete(show);
        return "Show deleted successfully";
    }

    @Override
    public List<ShowDTO> searchShows(Long movieId, Long theatreId, LocalDate date) throws CineBookException {
        return showRepository.searchShows(movieId, theatreId, date)
                .stream()
                .map(Show::toDTO)
                .collect(Collectors.toList());
    }
}
