package com.archbattle.service;

import com.archbattle.repository.BattleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SlugService {

    private final BattleRepository battleRepository;

    public String generateSlug(String useCase) {
        String base = useCase
                .toLowerCase()
                .trim()
                .replaceAll("[^a-z0-9\\s]", "")
                .replaceAll("\\s+", "-");

        if (base.length() > 50) {
            base = base.substring(0, 50);
        }

        String slug = "nova-vs-rex-" + base + "-" +
                UUID.randomUUID().toString().substring(0, 6);

        if (battleRepository.existsBySlug(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 4);
        }

        return slug;
    }
}