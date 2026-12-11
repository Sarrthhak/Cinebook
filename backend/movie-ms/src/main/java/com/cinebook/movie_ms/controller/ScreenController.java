package com.cinebook.movie_ms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.cinebook.movie_ms.dto.ScreenDTO;
import com.cinebook.movie_ms.exception.CineBookException;
import com.cinebook.movie_ms.service.ScreenService;

@RestController
@RequestMapping("/cinebook/screens")
public class ScreenController {

    @Autowired
    private ScreenService screenService;

    @PostMapping("/addScreen")
    public ResponseEntity<ScreenDTO> addScreen(@RequestBody ScreenDTO screenDTO) throws CineBookException {
        ScreenDTO addedScreen = screenService.addScreen(screenDTO);
        return new ResponseEntity<>(addedScreen, HttpStatus.CREATED);
    }

    @PutMapping("/updateScreen/{id}")
    public ResponseEntity<ScreenDTO> updateScreen(@PathVariable("id") Long id, @RequestBody ScreenDTO screenDTO) throws CineBookException {
        ScreenDTO updatedScreen = screenService.updateScreen(id, screenDTO);
        return ResponseEntity.ok(updatedScreen);
    }

    @GetMapping("/getAllScreens")
    public ResponseEntity<List<ScreenDTO>> getAllScreens() throws CineBookException {
        List<ScreenDTO> screens = screenService.getAllScreens();
        return ResponseEntity.ok(screens);
    }

    @GetMapping("/getScreenById/{id}")
    public ResponseEntity<ScreenDTO> getScreenById(@PathVariable("id") Long id) throws CineBookException {
        ScreenDTO screen = screenService.getScreenById(id);
        return ResponseEntity.ok(screen);
    }

    @GetMapping("/theatre/{theatreId}")
    public ResponseEntity<List<ScreenDTO>> getScreensByTheatre(@PathVariable("theatreId") Long theatreId) throws CineBookException {
        List<ScreenDTO> screens = screenService.getScreensByTheatre(theatreId);
        return ResponseEntity.ok(screens);
    }

    @DeleteMapping("/deleteScreen/{id}")
    public ResponseEntity<String> deleteScreen(@PathVariable("id") Long id) throws CineBookException {
        String message = screenService.deleteScreen(id);
        return ResponseEntity.ok(message);
    }
}
