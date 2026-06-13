package com.archbattle.service;

import com.archbattle.exception.BattleNotFoundException;
import com.archbattle.exception.VoteAlreadyCastException;
import com.archbattle.model.Battle;
import com.archbattle.model.Vote;
import com.archbattle.repository.BattleRepository;
import com.archbattle.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class VoteService {

    private final VoteRepository voteRepository;
    private final BattleRepository battleRepository;

    @Transactional
    public void castVote(String slug, String choice, String voterIp) {
        Battle battle = battleRepository.findBySlug(slug)
                .orElseThrow(() -> new BattleNotFoundException(slug));

        if (voteRepository.existsByBattleAndVoterIp(battle, voterIp)) {
            throw new VoteAlreadyCastException();
        }

        String normalizedChoice = choice.toUpperCase();
        if (!normalizedChoice.equals("NOVA") && !normalizedChoice.equals("REX")) {
            throw new IllegalArgumentException("Choice must be NOVA or REX");
        }

        Vote vote = Vote.builder()
                .battle(battle)
                .voterIp(voterIp)
                .choice(normalizedChoice)
                .build();
        voteRepository.save(vote);

        if (normalizedChoice.equals("NOVA")) {
            battle.setNovaVotes(battle.getNovaVotes() + 1);
        } else {
            battle.setRexVotes(battle.getRexVotes() + 1);
        }
        battleRepository.save(battle);
        log.info("Vote cast for {} in battle {}", normalizedChoice, slug);
    }
}