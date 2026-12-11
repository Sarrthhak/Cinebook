package com.cinebook.bookingms.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.cinebook.bookingms.entity.Booking;
import com.cinebook.bookingms.entity.BookingStatus;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserId(Long userId);

    List<Booking> findByShowId(Long showId);

    Optional<Booking> findByBookingReference(String bookingReference);

    List<Booking> findByBookingStatus(BookingStatus bookingStatus);

    @Query("""
        SELECT COALESCE(SUM(b.numberOfSeats),0)
        FROM Booking b
        WHERE b.showId = :showId
        AND b.bookingStatus = com.cinebook.bookingms.entity.BookingStatus.BOOKED
        """)
Integer getBookedSeats(Long showId);
}
