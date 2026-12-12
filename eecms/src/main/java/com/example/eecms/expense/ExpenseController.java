package com.example.eecms.expense;

import com.example.eecms.claim.Claim;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/claims/{claimId}/expenses")
public class ExpenseController {

    public ExpenseController(ExpenseRepository expenseRepository, ExpenseService expenseService) {
        this.expenseRepository = expenseRepository;
        this.expenseService = expenseService;
    }

    private final ExpenseRepository expenseRepository;
    private final ExpenseService expenseService;

@PostMapping
    ResponseEntity<ExpenseResponse> addExpenses(@PathVariable Long claimId,
                                        @Valid @RequestBody ExpenseRequest expenseRequest,
                                        Authentication authentication){
                String username = authentication.getName();

                Expense expense = expenseService.addExpense(
                        claimId,expenseRequest ,username);

                return ResponseEntity.status(HttpStatus.CREATED).body(new ExpenseResponse(expense));
}

@GetMapping
    ResponseEntity<List<ExpenseResponse>> viewExpenseByClaim(@PathVariable Long claimId, Authentication authentication ){

    String username = authentication.getName();

    List<Expense> expenseList = expenseService.viewExpenseByClaim(claimId, username);

    List<ExpenseResponse> responses = expenseList.stream().map(ExpenseResponse::new).toList();
    return ResponseEntity.ok(responses);

    }

    @PutMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponse> updateExpense(
            @PathVariable("claimId") Long claimId,
            @PathVariable("expenseId") Long expenseId,
            @Valid @RequestBody ExpenseRequest expenseRequest,
            Authentication authentication
    ) {

        String username = authentication.getName();

        Expense updatedExpense = expenseService.updateExpense(
                claimId,
                expenseId,
                expenseRequest,
                username
        );

        return ResponseEntity.ok(new ExpenseResponse(updatedExpense));
    }

    @DeleteMapping("/{expenseId}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long claimId,
                                              @PathVariable Long expenseId,
                                              Authentication authentication){
        String username = authentication.getName();

        expenseService.deleteExpense(claimId, expenseId, username);

        return ResponseEntity.noContent().build();


    }

}
