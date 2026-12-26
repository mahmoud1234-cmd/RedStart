package com.example.mini_application_web.service;

import com.example.mini_application_web.dto.EvolutionGroupe;
import com.example.mini_application_web.entity.Entrepreneur;
import com.example.mini_application_web.repository.EntrepreneurRepository;
import com.example.mini_application_web.util.EvolutionCalculator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EntrepreneurService {
    private final EntrepreneurRepository entrepreneurRepository;

    public EntrepreneurService(EntrepreneurRepository entrepreneurRepository) {
        this.entrepreneurRepository = entrepreneurRepository;
    }

    public List<Entrepreneur> findAll() {
        return entrepreneurRepository.findAll();
    }

    public Entrepreneur findById(Long id) {
        return entrepreneurRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Entrepreneur introuvable : " + id));
    }

    public Entrepreneur create(Entrepreneur entrepreneur) {
        entrepreneur.setId(null);
        return entrepreneurRepository.save(entrepreneur);
    }

    public Entrepreneur update(Long id, Entrepreneur data) {
        Entrepreneur existing = findById(id);
        existing.setName(data.getName());
        existing.setDepart(data.getDepart());
        existing.setMiParcours(data.getMiParcours());
        existing.setFinDeParcours(data.getFinDeParcours());
        return entrepreneurRepository.save(existing);
    }

    public void delete(Long id) {
        entrepreneurRepository.delete(findById(id));
    }

    public EvolutionGroupe calculerEvolutionGroupe() {
        List<Entrepreneur> complets = entrepreneurRepository.findAll().stream()
                .filter(e -> e.getDepart() != null && e.getFinDeParcours() != null)
                .toList();
        long totalDepart = complets.stream().mapToLong(Entrepreneur::getDepart).sum();
        long totalFin = complets.stream().mapToLong(Entrepreneur::getFinDeParcours).sum();
        return new EvolutionGroupe(complets.size(), totalDepart, totalFin,
                EvolutionCalculator.pourcentage(totalDepart, totalFin));
    }
}
