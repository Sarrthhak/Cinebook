package com.cinebook.payment_ms.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import com.cinebook.payment_ms.dto.BookingDTO;

@FeignClient(name="BOOKINGMS")
public interface BookingFeign {

    @GetMapping("/cinebook/bookings/getBookingById/{bookingId}")
    BookingDTO getBooking(@PathVariable("bookingId") Long bookingId);

}
