package com.archbattle.exception;

public class VoteAlreadyCastException extends RuntimeException {

    public VoteAlreadyCastException() {
        super("You have already cast your vote for this battle");
    }
}