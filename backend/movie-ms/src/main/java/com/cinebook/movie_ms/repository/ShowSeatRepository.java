package com.cinebook.movie_ms.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

import com.cinebook.movie_ms.entity.SeatStatus;
import com.cinebook.movie_ms.entity.ShowSeat;


public interface ShowSeatRepository extends JpaRepository<ShowSeat , Long>{
    List<ShowSeat> findByShowShowId(Long showId);

    List<ShowSeat> findByShowShowIdAndStatus(Long showId, SeatStatus status);
}
