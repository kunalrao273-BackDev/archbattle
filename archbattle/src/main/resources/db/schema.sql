-- ─────────────────────────────────────────────────────────
-- ArchBattle Database Schema
-- ─────────────────────────────────────────────────────────

-- Stores each battle session
CREATE TABLE IF NOT EXISTS battles (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                VARCHAR(255) UNIQUE NOT NULL,
    use_case            TEXT NOT NULL,
    status              VARCHAR(50) DEFAULT 'WAITING',
    winner              VARCHAR(10),
    judge_verdict       TEXT,
    nova_votes          INT DEFAULT 0,
    rex_votes           INT DEFAULT 0,
    current_round       INT DEFAULT 0,
    nova_rage_level     INT DEFAULT 1,
    rex_rage_level      INT DEFAULT 1,
    spectator_count     INT DEFAULT 0,
    created_at          TIMESTAMP DEFAULT NOW(),
    completed_at        TIMESTAMP
);

-- Stores every message exchanged in a battle
CREATE TABLE IF NOT EXISTS battle_messages (
    id              BIGSERIAL PRIMARY KEY,
    battle_id       UUID NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
    sender          VARCHAR(20) NOT NULL,
    message_type    VARCHAR(30) NOT NULL,
    content         TEXT NOT NULL,
    round_number    INT DEFAULT 0,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Stores Mermaid diagrams generated each round
CREATE TABLE IF NOT EXISTS architecture_diagrams (
    id              BIGSERIAL PRIMARY KEY,
    battle_id       UUID NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
    architect       VARCHAR(10) NOT NULL,
    mermaid_code    TEXT NOT NULL,
    round_number    INT NOT NULL,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Stores BOSS cross-questions and AI answers
CREATE TABLE IF NOT EXISTS boss_questions (
    id              BIGSERIAL PRIMARY KEY,
    battle_id       UUID NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
    question        TEXT NOT NULL,
    target          VARCHAR(10) NOT NULL,
    answer          TEXT,
    round_number    INT DEFAULT 0,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Stores votes cast per battle
CREATE TABLE IF NOT EXISTS votes (
    id              BIGSERIAL PRIMARY KEY,
    battle_id       UUID NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
    voter_ip        VARCHAR(50) NOT NULL,
    choice          VARCHAR(10) NOT NULL,
    created_at      TIMESTAMP DEFAULT NOW(),
    UNIQUE(battle_id, voter_ip)
);

-- Stores active spectator sessions
CREATE TABLE IF NOT EXISTS spectator_sessions (
    id              BIGSERIAL PRIMARY KEY,
    battle_id       UUID NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
    session_token   VARCHAR(100) UNIQUE NOT NULL,
    joined_at       TIMESTAMP DEFAULT NOW(),
    last_seen       TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- Indexes for performance
-- ─────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_battles_slug
    ON battles(slug);

CREATE INDEX IF NOT EXISTS idx_battles_status
    ON battles(status);

CREATE INDEX IF NOT EXISTS idx_messages_battle_id
    ON battle_messages(battle_id);

CREATE INDEX IF NOT EXISTS idx_messages_round
    ON battle_messages(battle_id, round_number);

CREATE INDEX IF NOT EXISTS idx_diagrams_battle_id
    ON architecture_diagrams(battle_id);

CREATE INDEX IF NOT EXISTS idx_boss_questions_battle_id
    ON boss_questions(battle_id);

CREATE INDEX IF NOT EXISTS idx_votes_battle_id
    ON votes(battle_id);

CREATE INDEX IF NOT EXISTS idx_spectator_battle_id
    ON spectator_sessions(battle_id);

    -- Round timer tracking
    CREATE TABLE IF NOT EXISTS round_timers (
        id                  BIGSERIAL PRIMARY KEY,
        battle_id           UUID NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
        round_number        INT NOT NULL,
        round_status        VARCHAR(30) DEFAULT 'ACTIVE',
        started_at          TIMESTAMP DEFAULT NOW(),
        ends_at             TIMESTAMP,
        completed_at        TIMESTAMP,
        duration_seconds    INT DEFAULT 120
    );

    CREATE INDEX IF NOT EXISTS idx_round_timers_battle_id
        ON round_timers(battle_id);