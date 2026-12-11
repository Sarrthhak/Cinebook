package com.cinebook.bookingms.dto;

import java.time.LocalDateTime;
import com.cinebook.bookingms.entity.Booking;
import com.cinebook.bookingms.entity.BookingStatus;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@AllArgsConstructor
@NoArgsConstructor
public class BookingDTO {

    private Long bookingId;

    private Long userId;

    private Long showId;

    private Integer seatsBooked;

    private Double totalAmount;

    private BookingStatus bookingStatus;

    private LocalDateTime bookingTime;

    private String bookingReference;

    private Boolean isActive;

    private String seatsList;

    public Booking toEntity() {
        return new Booking(
                bookingId,
                userId,
                showId,
                seatsBooked,
                totalAmount,
                bookingStatus,
                bookingTime,
                bookingReference,
                isActive,
                seatsList
        );
    }
}