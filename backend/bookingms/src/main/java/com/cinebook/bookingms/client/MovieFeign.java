package com.cinebook.bookingms.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.cinebook.bookingms.dto.ShowDTO;

@FeignClient(name = "movie-ms")
public interface MovieFeign {

    @GetMapping("/cinebook/shows/getShowById/{id}")
    ShowDTO getShow(@PathVariable("id") Long id);
}
