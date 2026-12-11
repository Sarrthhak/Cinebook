package com.cinebook.bookingms.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ShowDTO {

    private Long showId;

    private Long movieId;
    private String movieTitle;

    private Long screenId;

    private LocalDate showDate;

    private LocalTime showTime;

    private Double ticketPrice;

    private Boolean isActive;

    private ScreenDTO screen;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class ScreenDTO {
        private Long screenId;
        private String screenName;
        private Integer capacity;
        private String screenType;
    }

    public Integer getCapacity() {
        return screen != null ? screen.getCapacity() : null;
    }
}