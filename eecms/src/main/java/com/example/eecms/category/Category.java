package com.example.eecms.category;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "forum_category")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;
    @Column(length = 500)
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal maxAmountPerUnit;
    @Column(nullable = false)
    private boolean receiptRequired;
    @Column(nullable = false)
    private boolean active = true;

    public Category() {
    }

    public Long getId() {return id;}

    public void setId(Long id) {this.id = id;}

    public String getName() {return name;}

    public void setName(String name) {this.name = name;}

    public String getDescription() {return description;}

    public void setDescription(String description) {this.description = description;}

    public BigDecimal getMaxAmountPerUnit() {return maxAmountPerUnit;}

    public void setMaxAmountPerUnit(BigDecimal maxAmountPerUnit) {this.maxAmountPerUnit = maxAmountPerUnit;}

    public boolean isReceiptRequired() {return receiptRequired;}

    public void setReceiptRequired(boolean receiptRequired) {this.receiptRequired = receiptRequired;}

    public boolean isActive() {return active;}

    public void setActive(boolean active) {this.active = active;}
}
