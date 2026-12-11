package com.cinebook.movie_ms.entity;

import java.time.LocalDate;
import java.time.LocalTime;

import com.cinebook.movie_ms.dto.ShowDTO;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "shows")
@AllArgsConstructor
@NoArgsConstructor
@Data
public class Show {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long showId;

    @ManyToOne
    @JoinColumn(name = "movie_id")
    private Movie movie;

    @ManyToOne
    @JoinColumn(name = "screen_id")
    private Screen screen;

    private LocalDate showDate;

    private LocalTime showTime;

    private Double ticketPrice;

    private Boolean isActive = true;

    public ShowDTO toDTO() {
        return new ShowDTO(
                this.showId,
                this.movie.getMovieId(),
                this.screen.getScreenId(),
                this.showDate,
                this.showTime,
                this.ticketPrice,
                this.isActive,
                this.movie != null ? this.movie.toDTO() : null,
                this.screen != null ? this.screen.toDTO() : null);
    }
}