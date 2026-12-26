package com.example.mini_application_web.dto;

import java.math.BigDecimal;

public record EvolutionGroupe(
        int nombreEntrepreneurs,
        long totalDepart,
        long totalFinDeParcours,
        BigDecimal evolution) {
}
