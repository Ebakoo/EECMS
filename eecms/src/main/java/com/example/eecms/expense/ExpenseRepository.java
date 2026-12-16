package com.example.eecms.expense;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByClaimId(Long claimId);
    Optional<Expense> findByIdAndClaimId(Long id, Long claimId);
    boolean existsByCategoryId(Long categoryId);
}
