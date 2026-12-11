package com.cinebook.movie_ms.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cinebook.movie_ms.entity.Theatre;

public interface TheatreRepository extends JpaRepository<Theatre, Long> {
    List<Theatre> findByCityIgnoreCase(String city);

    List<Theatre> findByPincode(Integer pincode);

    List<Theatre> findByIsActiveTrue();

    Optional<Theatre> findByTheatreNameIgnoreCaseAndAddressIgnoreCase(
            String theatreName,
            String address);

    List<Theatre> findByTheatreNameContainingIgnoreCase(String theatreName);

    List<Theatre> findByCityIgnoreCaseAndIsActiveTrue(String city);

    List<Theatre> findByPincodeAndIsActiveTrue(Integer pincode);

}
