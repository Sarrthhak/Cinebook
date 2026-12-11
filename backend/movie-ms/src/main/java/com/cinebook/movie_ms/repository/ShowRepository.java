package com.cinebook.movie_ms.repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.cinebook.movie_ms.entity.Show;

@Repository
public interface ShowRepository extends JpaRepository<Show, Long> {

    List<Show> findByMovieMovieId(Long movieId);

    List<Show> findByScreenScreenId(Long screenId);

    List<Show> findByMovieMovieIdAndScreenScreenId(Long movieId, Long screenId);

    List<Show> findByScreenTheatreTheatreId(Long theatreId);

    List<Show> findByScreenScreenIdAndShowDate(Long screenId, java.time.LocalDate showDate);

    List<Show> findByShowDate(java.time.LocalDate showDate);

    @Query("SELECT s FROM Show s WHERE " +
            "(:movieId IS NULL OR s.movie.movieId = :movieId) AND " +
            "(:theatreId IS NULL OR s.screen.theatre.theatreId = :theatreId) AND " +
            "(:showDate IS NULL OR s.showDate = :showDate)")
    List<Show> searchShows(@Param("movieId") Long movieId,
            @Param("theatreId") Long theatreId,
            @Param("showDate") LocalDate showDate);

    List<Show> findByScreenScreenIdAndShowDateAndIsActiveTrue(
        Long screenId,
        LocalDate showDate);

    List<Show> findByScreenTheatreTheatreIdAndShowDate(
        Long theatreId,
        LocalDate showDate);
}
