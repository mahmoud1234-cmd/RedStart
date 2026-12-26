package com.example.mini_application_web.entity;

import com.example.mini_application_web.util.EvolutionCalculator;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Entrepreneur {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Long depart;
    private Long miParcours;
    private Long finDeParcours;

    public BigDecimal getEvolution() {
        return EvolutionCalculator.pourcentage(depart, finDeParcours);
    }
}
