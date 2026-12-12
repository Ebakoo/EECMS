package com.example.eecms.expense;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseResponse {
    private Long id;
    private Long categoryId;
    private String categoryName;
    private LocalDate expenseDate;
    private String description;
    private BigDecimal quantity;
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;
    private BigDecimal allowedTotal;
    private BigDecimal disallowedTotal;

    public ExpenseResponse(Expense expense) {

        this.id = expense.getId();

        this.categoryId = expense.getCategory().getId();
        this.categoryName = expense.getCategory().getName();

        this.expenseDate = expense.getExpenseDate();
        this.description = expense.getDescription();
        this.quantity = expense.getQuantity();
        this.unitPrice = expense.getUnitPrice();
        this.lineTotal = expense.getLineTotal();
        this.allowedTotal = expense.getAllowedTotal();
        this.disallowedTotal = expense.getDisallowedTotal();
    }

    public Long getId() {
        return id;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public LocalDate getExpenseDate() {
        return expenseDate;
    }

    public String getDescription() {
        return description;
    }

    public BigDecimal getQuantity() {
        return quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public BigDecimal getLineTotal() {
        return lineTotal;
    }

    public BigDecimal getAllowedTotal() {
        return allowedTotal;
    }

    public BigDecimal getDisallowedTotal() {
        return disallowedTotal;
    }
}
