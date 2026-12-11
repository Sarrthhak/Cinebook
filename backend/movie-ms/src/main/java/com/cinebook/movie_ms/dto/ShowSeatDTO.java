package com.cinebook.movie_ms.dto;

import com.cinebook.movie_ms.entity.SeatStatus;
import com.cinebook.movie_ms.entity.Show;
import com.cinebook.movie_ms.entity.ShowSeat;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ShowSeatDTO {
    private Long id;
    private Show show;
    private String seatNumber;
    private SeatStatus status;

    public ShowSeat toEntity() {
        return new ShowSeat(this.id, this.show, this.seatNumber, this.status);
    }
}