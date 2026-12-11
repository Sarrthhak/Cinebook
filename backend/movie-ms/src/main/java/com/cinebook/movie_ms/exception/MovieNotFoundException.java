package com.cinebook.movie_ms.exception;

public class MovieNotFoundException extends CineBookException {
    public static final long serialVersionUID = 2L;

    public MovieNotFoundException(String message) {
        super(message);
    }
}
