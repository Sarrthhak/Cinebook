package com.cinebook.movie_ms.dto;

import java.time.LocalDate;

import com.cinebook.movie_ms.entity.Movie;

import jakarta.persistence.Column;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MovieDTO {
    private Long movieId;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    private String genre;

    private String language;

    private Integer duration;      // in minutes

    private String certificate;    // U, U/A, A

    private LocalDate releaseDate;

    private String posterUrl;

    private Boolean isActive = true;

    public Movie toEntity(){
        return new Movie(this.movieId, this.title, this.description, this.genre, this.language, this.duration, this.certificate, this.releaseDate, this.posterUrl, this.isActive);
    }
}
