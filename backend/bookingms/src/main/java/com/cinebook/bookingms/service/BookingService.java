package com.cinebook.bookingms.service;

import java.util.List;
import com.cinebook.bookingms.dto.BookingDTO;
import com.cinebook.bookingms.exception.CineBookException;

public interface BookingService {
    BookingDTO createBooking(BookingDTO dto) throws CineBookException;

    BookingDTO getBookingById(Long bookingId) throws CineBookException;

    List<BookingDTO> getBookingsByUser(Long userId) throws CineBookException;

    List<BookingDTO> getBookingsByShow(Long showId) throws CineBookException;

    String cancelBooking(Long bookingId) throws CineBookException;

    List<BookingDTO> getAllBookings() throws CineBookException;
}
