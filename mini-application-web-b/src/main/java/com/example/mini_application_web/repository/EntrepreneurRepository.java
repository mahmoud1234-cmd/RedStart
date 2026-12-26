package com.example.mini_application_web.repository;

import com.example.mini_application_web.entity.Entrepreneur;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EntrepreneurRepository extends JpaRepository<Entrepreneur, Long> {
}
