package com.example.eecms.expense;

import com.example.eecms.category.Category;
import com.example.eecms.category.CategoryRepository;
import com.example.eecms.claim.Claim;
import com.example.eecms.claim.ClaimRepository;
import com.example.eecms.claim.ClaimStatus;
import com.example.eecms.user.Role;
import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

@Service
public class ExpenseService {
    public ExpenseService(ExpenseRepository expenseRepository, ClaimRepository claimRepository, CategoryRepository categoryRepository, UserRepository userRepository) {
        this.expenseRepository = expenseRepository;
        this.claimRepository = claimRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }
    private final ExpenseRepository expenseRepository;
    private final ClaimRepository claimRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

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

        validateClaimViewAccess(claim, username);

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

    private void validateClaimViewAccess(Claim claim, String username) {
        if (claim.getEmployee().getUsername().equals(username)) {
            return;
        }
        User viewer = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean managerAccess =
                viewer.getRole() == Role.MANAGER &&
                        claim.getStatus() == ClaimStatus.PENDING_MANAGER_APPROVAL &&
                        viewer.getDepartment() != null &&
                        !viewer.getDepartment().isBlank() &&
                        Objects.equals(
                                viewer.getDepartment(),
                                claim.getEmployee().getDepartment()
                        );
        boolean financeAccess =
                viewer.getRole() == Role.FINANCE_OFFICER &&
                        claim.getStatus() == ClaimStatus.PENDING_FINANCE_REVIEW;

        if (!managerAccess && !financeAccess) {
            throw new RuntimeException("You cannot view this claim");
        }

    }

    }
