package com.archbattle.exception;

public class BattleAlreadyCompletedException extends RuntimeException {

    public BattleAlreadyCompletedException(String slug) {
        super("Battle with slug: " + slug + " is already completed");
    }
}