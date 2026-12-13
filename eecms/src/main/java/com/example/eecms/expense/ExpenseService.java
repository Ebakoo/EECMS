package com.example.eecms.expense;

import com.example.eecms.category.Category;
import com.example.eecms.category.CategoryRepository;
import com.example.eecms.claim.Claim;
import com.example.eecms.claim.ClaimRepository;
import com.example.eecms.claim.ClaimStatus;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ExpenseService {
    public ExpenseService(ExpenseRepository expenseRepository, ClaimRepository claimRepository, CategoryRepository categoryRepository) {
        this.expenseRepository = expenseRepository;
        this.claimRepository = claimRepository;
        this.categoryRepository = categoryRepository;
    }
    private final ExpenseRepository expenseRepository;
    private final ClaimRepository claimRepository;
    private final CategoryRepository categoryRepository;

    @Transactional
    public Expense addExpense(Long claimId,
                              ExpenseRequest expenseRequest, String username){

        Claim claim = claimRepository.findById(claimId).orElseThrow(
                () -> new RuntimeException("Claim not found"));

        if (!claim.getEmployee().getUsername().equals(username)){
            throw new RuntimeException("You cannot modify this claim because this claim isn't owned by you");
        }

        if (claim.getStatus() != ClaimStatus.DRAFT &&
                claim.getStatus() != ClaimStatus.RETURNED){
            throw new RuntimeException("Expenses can only be added to draft or returned claims");
        }

        Category category = categoryRepository.findById(expenseRequest.getCategoryId())
                .orElseThrow(()-> new RuntimeException("Category not found"));

        if (!category.isActive()){
            throw new RuntimeException("This Category is inactive");
        }

        BigDecimal lineTotal = expenseRequest.getQuantity()
                .multiply(expenseRequest.getUnitPrice());
        BigDecimal maximumAllowed = expenseRequest.getQuantity()
                .multiply(category.getMaxAmountPerUnit());

        BigDecimal allowedAmount = lineTotal.min(maximumAllowed);
        BigDecimal disallowedAmount = lineTotal.subtract(allowedAmount);

        if (expenseRequest.getExpenseDate().isBefore(claim.getStartDate()) ||
            expenseRequest.getExpenseDate().isAfter(claim.getEndDate())) {
            throw new RuntimeException(
                    "Expense date must be within the claim period: " +
                    claim.getStartDate() + " to " + claim.getEndDate());

        }


        Expense expense = new Expense();
        expense.setClaim(claim);
        expense.setCategory(category);
        expense.setExpenseDate(expenseRequest.getExpenseDate());
        expense.setDescription(expenseRequest.getDescription());
        expense.setQuantity(expenseRequest.getQuantity());
        expense.setUnitPrice(expenseRequest.getUnitPrice());

        expense.setLineTotal(lineTotal);
        expense.setAllowedTotal(allowedAmount);
        expense.setDisallowedTotal(disallowedAmount);




        return expenseRepository.save(expense);

    }


    @Transactional
    public List<Expense> viewExpenseByClaim(Long claimId, String username)
    {
        Claim claim = claimRepository.findById(claimId).orElseThrow(
                () -> new RuntimeException("Claim Not Found"));

        if (!claim.getEmployee().getUsername().equals(username)){
            throw new RuntimeException("You cannot view this claim");
        }

        return expenseRepository.findByClaimId(claimId);

    }

    @Transactional
    public Expense updateExpense(Long claimId, Long expenseId, ExpenseRequest expenseRequest, String username){

        Claim claim = claimRepository.findById(claimId).orElseThrow(
                () -> new RuntimeException("Claim not found"));

        if (!claim.getEmployee().getUsername().equals(username)){
            throw new RuntimeException("You cannot modify this claim because this claim isn't owned by you");
        }
        if (claim.getStatus() != ClaimStatus.DRAFT &&
                claim.getStatus() != ClaimStatus.RETURNED) {
            throw new IllegalArgumentException(
                    "Only draft or returned claims can be modified");}

        if (expenseRequest.getExpenseDate().isBefore(claim.getStartDate())
                || expenseRequest.getExpenseDate().isAfter(claim.getEndDate())) {
            throw new RuntimeException("Expense date must be within the claim period");
        }

        Expense expense = expenseRepository.findByIdAndClaimId(expenseId, claimId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        Category category = categoryRepository.findById(expenseRequest.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        if (!category.isActive()){
            throw new RuntimeException("Category is inactive");
        }

        BigDecimal lineTotal = expenseRequest.getQuantity()
                .multiply(expenseRequest.getUnitPrice());

        BigDecimal maximumAllowed = expenseRequest.getQuantity()
                .multiply(category.getMaxAmountPerUnit());

        BigDecimal allowedAmount = lineTotal.min(maximumAllowed);

        BigDecimal disallowedAmount = lineTotal.subtract(allowedAmount);

        expense.setCategory(category);
        expense.setExpenseDate(expenseRequest.getExpenseDate());
        expense.setDescription(expenseRequest.getDescription());
        expense.setQuantity(expenseRequest.getQuantity());
        expense.setUnitPrice(expenseRequest.getUnitPrice());

        expense.setLineTotal(lineTotal);
        expense.setAllowedTotal(allowedAmount);
        expense.setDisallowedTotal(disallowedAmount);

        return expenseRepository.save(expense);

    }

    @Transactional
    public void deleteExpense(
            Long claimId, Long expenseId, String username){

        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(()-> new RuntimeException("Claim not found"));

        if (!claim.getEmployee().getUsername().equals(username)) {
            throw new RuntimeException("You cannot modify this claim");
        }

        if (claim.getStatus() != ClaimStatus.DRAFT &&
                claim.getStatus() != ClaimStatus.RETURNED) {
            throw new IllegalArgumentException(
                    "Only returned expenses and expenses belonging to draft claims can be deleted");
        }


        Expense expense = expenseRepository
                .findByIdAndClaimId(expenseId, claimId)
                .orElseThrow(() ->
                        new RuntimeException("Expense not found"));


        expenseRepository.delete(expense);
    }

}
