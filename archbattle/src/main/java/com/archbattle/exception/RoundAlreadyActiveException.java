package com.archbattle.exception;

public class RoundAlreadyActiveException extends RuntimeException {

    public RoundAlreadyActiveException(Integer roundNumber) {
        super("Round " + roundNumber + " is already active for this battle");
    }
}