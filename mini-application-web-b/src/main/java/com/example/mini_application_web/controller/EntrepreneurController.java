package com.example.mini_application_web.controller;

import com.example.mini_application_web.dto.EvolutionGroupe;
import com.example.mini_application_web.entity.Entrepreneur;
import com.example.mini_application_web.service.EntrepreneurService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/entrepreneurs")
public class EntrepreneurController {
    private final EntrepreneurService entrepreneurService;

    public EntrepreneurController(EntrepreneurService entrepreneurService) {
        this.entrepreneurService = entrepreneurService;
    }

    @GetMapping
    public List<Entrepreneur> findAll() {
        return entrepreneurService.findAll();
    }

    @GetMapping("/evolution")
    public EvolutionGroupe evolutionGroupe() {
        return entrepreneurService.calculerEvolutionGroupe();
    }

    @GetMapping("/{id}")
    public Entrepreneur findById(@PathVariable Long id) {
        return entrepreneurService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Entrepreneur create(@RequestBody Entrepreneur entrepreneur) {
        return entrepreneurService.create(entrepreneur);
    }

    @PutMapping("/{id}")
    public Entrepreneur update(@PathVariable Long id, @RequestBody Entrepreneur entrepreneur) {
        return entrepreneurService.update(id, entrepreneur);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        entrepreneurService.delete(id);
    }
}
