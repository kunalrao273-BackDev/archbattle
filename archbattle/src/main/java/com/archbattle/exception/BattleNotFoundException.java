package com.archbattle.exception;

public class BattleNotFoundException extends RuntimeException {

    public BattleNotFoundException(String slug) {
        super("Battle not found with slug: " + slug);
    }
}