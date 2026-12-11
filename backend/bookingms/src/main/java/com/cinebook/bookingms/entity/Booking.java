package com.cinebook.bookingms.entity;

import java.time.LocalDateTime;

import com.cinebook.bookingms.dto.BookingDTO;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long bookingId;

    private Long userId;

    private Long showId;

    @Column(name = "seats_booked")
    private Integer numberOfSeats;

    private Double totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private BookingStatus bookingStatus;

    private LocalDateTime bookingTime;

    private String bookingReference;

    private Boolean isActive;

    private String seatsList;

    public BookingDTO toDTO() {
        return new BookingDTO(
                bookingId,
                userId,
                showId,
                numberOfSeats,
                totalAmount,
                bookingStatus,
                bookingTime,
                bookingReference,
                isActive,
                seatsList
        );
    }
}