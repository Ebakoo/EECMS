package com.example.eecms.category;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    boolean existsByNameIgnoreCase(String name);
    List<Category> findAllByActiveTrue();

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

}
