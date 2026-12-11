package com.cinebook.movie_ms.dto;

import java.time.LocalDateTime;
import com.cinebook.movie_ms.entity.Screen;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScreenDTO {
    private Long screenId;
    private String screenName;   // Screen 1, Screen 2
    private Integer capacity;
    private String screenType;   // IMAX, 2D, etc.
    private Long theatreId;
    private TheatreDTO theatre;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Screen toEntity() {
        Screen screen = new Screen();
        screen.setScreenId(this.screenId);
        screen.setScreenName(this.screenName);
        screen.setCapacity(this.capacity);
        screen.setScreenType(this.screenType);
        screen.setIsActive(this.isActive != null ? this.isActive : true);
        screen.setCreatedAt(this.createdAt);
        screen.setUpdatedAt(this.updatedAt);
        return screen;
    }
}
