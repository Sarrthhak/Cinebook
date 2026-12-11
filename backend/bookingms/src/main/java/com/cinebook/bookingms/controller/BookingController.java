package com.cinebook.bookingms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.cinebook.bookingms.dto.BookingDTO;
import com.cinebook.bookingms.exception.CineBookException;
import com.cinebook.bookingms.service.BookingService;

@RestController
@RequestMapping("/cinebook/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;


    @PostMapping("/createBooking")
    public ResponseEntity<BookingDTO> createBooking(@RequestBody BookingDTO dto)
            throws CineBookException {

        BookingDTO created = bookingService.createBooking(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/getBookingById/{bookingId}")
    public ResponseEntity<BookingDTO> getBookingById(
            @PathVariable("bookingId") Long bookingId)
            throws CineBookException {

        return ResponseEntity.ok(
                bookingService.getBookingById(bookingId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<BookingDTO>> getBookingsByUser(
            @PathVariable("userId") Long userId)
            throws CineBookException {

        return ResponseEntity.ok(
                bookingService.getBookingsByUser(userId));
    }

    @GetMapping("/show/{showId}")
    public ResponseEntity<List<BookingDTO>> getBookingsByShow(
            @PathVariable("showId") Long showId)
            throws CineBookException {

        return ResponseEntity.ok(
                bookingService.getBookingsByShow(showId));
    }

    @GetMapping("/getAllBookings")
    public ResponseEntity<List<BookingDTO>> getAllBookings()
            throws CineBookException {

        return ResponseEntity.ok(
                bookingService.getAllBookings());
    }

    @PutMapping("/cancel/{id}")
    public ResponseEntity<String> cancelBooking(
            @PathVariable("id") Long id)
            throws CineBookException {

        return ResponseEntity.ok(
                bookingService.cancelBooking(id));
    }

}
