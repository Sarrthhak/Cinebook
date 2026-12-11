package com.cinebook.movie_ms.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "screens")
@AllArgsConstructor
@NoArgsConstructor
@Data
public class Screen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long screenId;

    private String screenName; // Screen 1, Screen 2

    private Integer capacity;

    private String screenType; // IMAX, 2D, 3D, etc.

    @ManyToOne
    @JoinColumn(name = "theatre_id")
    private Theatre theatre;

    private Boolean isActive = true;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public com.cinebook.movie_ms.dto.ScreenDTO toDTO() {
        return new com.cinebook.movie_ms.dto.ScreenDTO(
                this.screenId,
                this.screenName,
                this.capacity,
                this.screenType,
                this.theatre != null ? this.theatre.getTheatreId() : null,
                this.theatre != null ? this.theatre.toDTO() : null,
                this.isActive,
                this.createdAt,
                this.updatedAt);
    }
}