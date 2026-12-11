package com.cinebook.movie_ms.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "theatres")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Theatre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long theatreId;

    @Column(nullable = false)
    private String theatreName;

    private String address;

    private String city;

    private String state;

    private Integer pincode;

    private Integer totalScreens;

    private Boolean isActive = true;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public com.cinebook.movie_ms.dto.TheatreDTO toDTO() {
        return new com.cinebook.movie_ms.dto.TheatreDTO(
            this.theatreId,
            this.theatreName,
            this.address,
            this.city,
            this.state,
            this.pincode,
            this.totalScreens,
            this.isActive,
            this.createdAt,
            this.updatedAt
        );
    }
}