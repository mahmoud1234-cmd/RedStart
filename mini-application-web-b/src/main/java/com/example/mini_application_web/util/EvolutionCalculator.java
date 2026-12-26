package com.example.mini_application_web.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class EvolutionCalculator {
    private EvolutionCalculator() {
    }

    public static BigDecimal pourcentage(Long depart, Long fin) {
        if (depart == null || fin == null || depart <= 0) {
            return null;
        }
        BigDecimal base = BigDecimal.valueOf(depart);
        return BigDecimal.valueOf(fin)
                .subtract(base)
                .multiply(BigDecimal.valueOf(100))
                .divide(base, 2, RoundingMode.HALF_UP);
    }
}
