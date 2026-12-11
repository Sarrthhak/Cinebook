package com.cinebook.movie_ms.dto;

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

    private Long screenId;

    private LocalDate showDate;

    private LocalTime showTime;

    private Double ticketPrice;

    private Boolean isActive;

    private MovieDTO movie;

    private ScreenDTO screen;
}
