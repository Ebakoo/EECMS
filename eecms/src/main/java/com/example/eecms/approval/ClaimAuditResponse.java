
package com.example.eecms.approval;

import com.example.eecms.claim.Claim;
import com.example.eecms.claim.ClaimStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Stream;

public class ClaimAuditResponse {

    private Long claimId;
    private String claimNumber;
    private String employeeName;

    private String purpose;
    private String destination;
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private ClaimStatus status;

    private LocalDateTime createdAt;
    private LocalDateTime submittedAt;
    private boolean showCreatedAt;
    private List<ApprovalHistoryResponse> history;

    public ClaimAuditResponse(Claim claim, List<ApprovalHistoryResponse> history, boolean showCreatedAt) {

        this.claimId = claim.getId();
        this.claimNumber = claim.getClaimNumber();

        this.employeeName = Stream.of(
                        claim.getEmployee().getFirstName(),
                        claim.getEmployee().getMiddleName(),
                        claim.getEmployee().getLastName()
                )
                .filter(name -> name != null && !name.isBlank())
                .collect(java.util.stream.Collectors.joining(" "));

        this.purpose = claim.getPurpose();
        this.destination = claim.getDestination();
        this.startDate = claim.getStartDate();
        this.endDate = claim.getEndDate();
        this.description = claim.getDescription();
        this.status = claim.getStatus();

        this.createdAt = claim.getCreatedAt();
        this.submittedAt = claim.getSubmittedAt();

        this.history = history;
        this.showCreatedAt = showCreatedAt;
    }

    public Long getClaimId() {
        return claimId;
    }

    public String getClaimNumber() {
        return claimNumber;
    }

    public String getEmployeeName() {
        return employeeName;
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

    public List<ApprovalHistoryResponse> getHistory() {
        return history;
    }
    public boolean isShowCreatedAt() {
        return showCreatedAt;
    }

}
