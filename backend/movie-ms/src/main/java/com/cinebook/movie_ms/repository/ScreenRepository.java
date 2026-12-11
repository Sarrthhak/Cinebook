package com.cinebook.movie_ms.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.cinebook.movie_ms.entity.Screen;

@Repository
public interface ScreenRepository extends JpaRepository<Screen, Long> {
    Optional<Screen> findByScreenNameIgnoreCaseAndTheatreTheatreId(
            String screenName,
            Long theatreId);

    List<Screen> findByTheatreTheatreId(Long theatreId);

    List<Screen> findByTheatreTheatreIdAndIsActiveTrue(Long theatreId);

    List<Screen> findByIsActiveTrue();
}
