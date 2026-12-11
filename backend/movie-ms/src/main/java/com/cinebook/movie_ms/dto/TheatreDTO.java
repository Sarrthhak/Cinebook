package com.cinebook.movie_ms.dto;

import java.time.LocalDateTime;
import com.cinebook.movie_ms.entity.Theatre;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TheatreDTO {
    private Long theatreId;
    private String theatreName;
    private String address;
    private String city;
    private String state;
    private Integer pincode;
    private Integer totalScreens;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Theatre toEntity() {
        return new Theatre(
            this.theatreId,
            this.theatreName,
            this.address,
            this.city,
            this.state,
            this.pincode,
            this.totalScreens,
            this.isActive != null ? this.isActive : true,
            this.createdAt,
            this.updatedAt
        );
    }
}
