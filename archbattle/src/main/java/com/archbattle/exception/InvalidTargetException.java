package com.archbattle.exception;

public class InvalidTargetException extends RuntimeException {

    public InvalidTargetException(String target) {
        super("Invalid target: " + target + ". Must be NOVA or REX");
    }
}