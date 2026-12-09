package com.example.eecms.expense;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseRequest {

    @NotNull
    private Long categoryId;
    @NotNull
    private LocalDate expenseDate;
    @NotBlank
    private String description;
    @NotNull
    private BigDecimal quantity;
    @NotNull
    private BigDecimal unitPrice;


    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryID) {
        this.categoryId = categoryID;
    }

    public LocalDate getExpenseDate() {
        return expenseDate;
    }

    public void setExpenseDate(LocalDate expenseDate) {
        this.expenseDate = expenseDate;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getQuantity() {
        return quantity;
    }

    public void setQuantity(BigDecimal quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }
}
