package com.cinebook.bookingms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cinebook.bookingms.client.MovieFeign;
import com.cinebook.bookingms.client.UserFeign;
import com.cinebook.bookingms.dto.BookingDTO;
import com.cinebook.bookingms.dto.ShowDTO;
import com.cinebook.bookingms.dto.UserDTO;
import com.cinebook.bookingms.entity.Booking;
import com.cinebook.bookingms.entity.BookingStatus;
import com.cinebook.bookingms.exception.CineBookException;
import com.cinebook.bookingms.repository.BookingRepository;

@Service
@Transactional
public class BookingServiceImpl implements BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private MovieFeign movieFeign;

    @Autowired
    private UserFeign userFeign;

    @Override
    public BookingDTO createBooking(BookingDTO bookingDTO) throws CineBookException {

        if (bookingDTO.getShowId() == null) {
            throw new CineBookException("SHOW_NOT_FOUND");
        }

        if (bookingDTO.getUserId() == null) {
            throw new CineBookException("INVALID_USER_ID");
        }

        if (bookingDTO.getSeatsBooked() == null || bookingDTO.getSeatsBooked() <= 0) {
            throw new CineBookException("INVALID_SEAT_COUNT");
        }

        // Fetch Show
        ShowDTO show;
        try {
            show = movieFeign.getShow(bookingDTO.getShowId());
        } catch (Exception e) {
            throw new CineBookException("SHOW_NOT_FOUND");
        }

        if (show == null) {
            throw new CineBookException("SHOW_NOT_FOUND");
        }

        if (!Boolean.TRUE.equals(show.getIsActive())) {
            throw new CineBookException("SHOW_INACTIVE");
        }

        // Fetch User
        UserDTO user;
        try {
            user = userFeign.getUser(bookingDTO.getUserId());
        } catch (Exception e) {
            throw new CineBookException("USER_NOT_FOUND");
        }

        if (user == null) {
            throw new CineBookException("USER_NOT_FOUND");
        }

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new CineBookException("USER_INACTIVE");
        }

        // Show already completed?
        LocalDateTime showDateTime =
                LocalDateTime.of(show.getShowDate(), show.getShowTime());

        if (showDateTime.isBefore(LocalDateTime.now())) {
            throw new CineBookException("SHOW_ALREADY_COMPLETED");
        }

        // Seat Availability
        Integer bookedSeats = bookingRepository.getBookedSeats(show.getShowId());

        if (bookedSeats == null) {
            bookedSeats = 0;
        }

        Integer availableSeats = show.getCapacity() - bookedSeats;

        if (bookingDTO.getSeatsBooked() > availableSeats) {
            throw new CineBookException("SEATS_NOT_AVAILABLE");
        }

        // Validate individual seat locks
        if (bookingDTO.getSeatsList() != null && !bookingDTO.getSeatsList().trim().isEmpty()) {
            String[] selectedSeats = bookingDTO.getSeatsList().split("\\s*,\\s*");
            List<Booking> existing = bookingRepository.findByShowId(bookingDTO.getShowId());
            for (Booking eb : existing) {
                if (eb.getBookingStatus() == BookingStatus.BOOKED && eb.getSeatsList() != null) {
                    String[] booked = eb.getSeatsList().split("\\s*,\\s*");
                    for (String sel : selectedSeats) {
                        for (String bkd : booked) {
                            if (sel.trim().equalsIgnoreCase(bkd.trim())) {
                                throw new CineBookException("SEATS_ALREADY_BOOKED");
                            }
                        }
                    }
                }
            }
        }

        // Calculate Total (including 18% GST/Tax)
        Double subtotal = show.getTicketPrice() * bookingDTO.getSeatsBooked();
        Double tax = subtotal * 0.18;
        Double total = Math.round((subtotal + tax) * 100.0) / 100.0;

        bookingDTO.setTotalAmount(total);
        bookingDTO.setBookingStatus(BookingStatus.BOOKED);
        bookingDTO.setBookingTime(LocalDateTime.now());
        bookingDTO.setIsActive(true);

        String bookingReference =
                "CB" +
                System.currentTimeMillis() +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 8)
                        .toUpperCase();

        bookingDTO.setBookingReference(bookingReference);

        Booking booking = bookingDTO.toEntity();
        Booking saved = bookingRepository.save(booking);

        return saved.toDTO();
    }

    @Override
    public BookingDTO getBookingById(Long bookingId) throws CineBookException {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new CineBookException("BOOKING_NOT_FOUND"));

        return booking.toDTO();
    }

    @Override
    public List<BookingDTO> getBookingsByUser(Long userId) throws CineBookException {

        if (userId == null) {
            throw new CineBookException("INVALID_USER_ID");
        }

        try {
            userFeign.getUser(userId);
        } catch (Exception e) {
            throw new CineBookException("USER_NOT_FOUND");
        }

        return bookingRepository.findByUserId(userId)
                .stream()
                .map(Booking::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<BookingDTO> getBookingsByShow(Long showId) throws CineBookException {

        if (showId == null) {
            throw new CineBookException("SHOW_NOT_FOUND");
        }

        try {
            movieFeign.getShow(showId);
        } catch (Exception e) {
            throw new CineBookException("SHOW_NOT_FOUND");
        }

        return bookingRepository.findByShowId(showId)
                .stream()
                .map(Booking::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public String cancelBooking(Long bookingId) throws CineBookException {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new CineBookException("BOOKING_NOT_FOUND"));

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new CineBookException("BOOKING_ALREADY_CANCELLED");
        }

        ShowDTO show = movieFeign.getShow(booking.getShowId());

        LocalDateTime showDateTime =
                LocalDateTime.of(show.getShowDate(), show.getShowTime());

        if (showDateTime.isBefore(LocalDateTime.now())) {
            throw new CineBookException("SHOW_ALREADY_COMPLETED");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);
        booking.setIsActive(false);

        bookingRepository.save(booking);

        return "Booking cancelled successfully";
    }

    @Override
    public List<BookingDTO> getAllBookings() throws CineBookException {
        return bookingRepository.findAll()
                .stream()
                .map(Booking::toDTO)
                .collect(Collectors.toList());
    }

   
}
