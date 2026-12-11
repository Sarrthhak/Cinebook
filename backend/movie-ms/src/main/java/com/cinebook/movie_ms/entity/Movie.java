package com.cinebook.movie_ms.entity;

import java.time.LocalDate;

import com.cinebook.movie_ms.dto.MovieDTO;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "movies")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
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

    public MovieDTO toDTO(){
        return new MovieDTO(this.movieId, this.title, this.description, this.genre, this.language, this.duration, this.certificate, this.releaseDate, this.posterUrl, this.isActive);
    }
}