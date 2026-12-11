package com.cinebook.movie_ms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.cinebook.movie_ms.dto.TheatreDTO;
import com.cinebook.movie_ms.exception.CineBookException;
import com.cinebook.movie_ms.service.TheatreService;

@RestController
@RequestMapping("/cinebook/theatres")
public class TheatreController {

    @Autowired
    private TheatreService theatreService;

    @PostMapping("/addTheatre")
    public ResponseEntity<TheatreDTO> addTheatre(@RequestBody TheatreDTO theatreDTO) throws CineBookException {
        TheatreDTO addedTheatre = theatreService.addTheatre(theatreDTO);
        return new ResponseEntity<>(addedTheatre, HttpStatus.CREATED);
    }

    @PutMapping("/updateTheatre/{id}")
    public ResponseEntity<TheatreDTO> updateTheatre(@PathVariable("id") Long id, @RequestBody TheatreDTO theatreDTO) throws CineBookException {
        TheatreDTO updatedTheatre = theatreService.updateTheatre(id, theatreDTO);
        return ResponseEntity.ok(updatedTheatre);
    }

    @GetMapping("/getAllTheatres")
    public ResponseEntity<List<TheatreDTO>> getAllTheatres() throws CineBookException {
        List<TheatreDTO> theatres = theatreService.getAllTheatres();
        return ResponseEntity.ok(theatres);
    }

    @GetMapping("/getTheatreById/{id}")
    public ResponseEntity<TheatreDTO> getTheatreById(@PathVariable("id") Long id) throws CineBookException {
        TheatreDTO theatre = theatreService.getTheatreById(id);
        return ResponseEntity.ok(theatre);
    }

    @GetMapping("/getTheatresByCity/{city}")
    public ResponseEntity<List<TheatreDTO>> getTheatresByCity(@PathVariable("city") String city) throws CineBookException {
        List<TheatreDTO> theatres = theatreService.getTheatresByCity(city);
        return ResponseEntity.ok(theatres);
    }

    @GetMapping("/getTheatresByPincode/{pincode}")
    public ResponseEntity<List<TheatreDTO>> getTheatresByPincode(@PathVariable("pincode") Integer pincode) throws CineBookException {
        List<TheatreDTO> theatres = theatreService.getTheatresByPincode(pincode);
        return ResponseEntity.ok(theatres);
    }

    @DeleteMapping("/deleteTheatre/{id}")
    public ResponseEntity<String> deleteTheatre(@PathVariable("id") Long id) throws CineBookException {
        String message = theatreService.deleteTheatre(id);
        return ResponseEntity.ok(message);
    }
}
