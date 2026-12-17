package com.example.eecms.claim;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ClaimResponse {
    private Long id;
    private String claimNumber;
    private String purpose;
    private String destination;
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private ClaimStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime submittedAt;

    private String employeeName;
    private String employeeUsername;

    public ClaimResponse(Claim claim){
        this.id = claim.getId();
        this.claimNumber = claim.getClaimNumber();
        this.purpose = claim.getPurpose();
        this.destination = claim.getDestination();
        this.startDate = claim.getStartDate();
        this.endDate = claim.getEndDate();
        this.description = claim.getDescription();
        this.status = claim.getStatus();
        this.createdAt = claim.getCreatedAt();
        this.submittedAt = claim.getSubmittedAt();
        if (claim.getEmployee() != null) {
            this.employeeName = claim.getEmployee().getFirstName() + " " +
                    claim.getEmployee().getMiddleName() + " " +
                    claim.getEmployee().getLastName();
            this.employeeUsername = claim.getEmployee().getUsername();
        }
    }

    public Long getId() {
        return id;
    }

    public String getClaimNumber() {
        return claimNumber;
    }

    public String getPurpose() {
        return purpose;
    }

    public String getDestination() {
        return destination;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public String getDescription() {
        return description;
    }

    public ClaimStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public String getEmployeeUsername() {
        return employeeUsername;
    }
}
