package com.cinebook.bookingms.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.cinebook.bookingms.dto.UserDTO;

@FeignClient(name = "profile-service")
public interface UserFeign {

    @GetMapping("/cinebook/get/{id}")
    UserDTO getUser(@PathVariable("id") Long id);
}
