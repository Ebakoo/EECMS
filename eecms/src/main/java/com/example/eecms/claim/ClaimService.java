package com.example.eecms.claim;

import com.example.eecms.approval.ApprovalAction;
import com.example.eecms.approval.ApprovalHistory;
import com.example.eecms.approval.ApprovalHistoryRepository;
import com.example.eecms.category.Category;
import com.example.eecms.claim.ClaimSequence.ClaimSequenceRepository;
import com.example.eecms.claim.ClaimSequence.ClaimSequenceService;
import com.example.eecms.expense.Expense;
import com.example.eecms.user.Role;
import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ClaimService {
    public ClaimService(ClaimRepository claimRepository, ClaimSequenceService sequenceService, ClaimSequenceRepository sequenceRepository, UserRepository userRepository, ApprovalHistoryRepository approvalHistoryRepository) {
        this.claimRepository = claimRepository;
        this.sequenceService = sequenceService;
        this.sequenceRepository = sequenceRepository;
        this.userRepository = userRepository;
        this.approvalHistoryRepository = approvalHistoryRepository;
    }

    private final ClaimRepository claimRepository;
    private final ClaimSequenceService sequenceService;
    private final ClaimSequenceRepository sequenceRepository;
    private final UserRepository userRepository;
    private final ApprovalHistoryRepository approvalHistoryRepository;

    @Transactional
    public Claim createClaim(Claim claim, String username){

        User employee = userRepository.findByUsername(username).orElseThrow(
                ()-> new IllegalArgumentException("User not found"));

        if (claim.getStartDate() == null || claim.getEndDate() == null) {
            throw new IllegalArgumentException("Start date and end date are required");}

        if (claim.getStartDate().isAfter(claim.getEndDate())) {
            throw new IllegalArgumentException("Start date cannot be after end date");
        }

        claim.setEmployee(employee);
        claim.setStatus(ClaimStatus.DRAFT);
        claim.setClaimNumber(sequenceService.generateClaimNumber());

        LocalDateTime now = LocalDateTime.now();
        claim.setCreatedAt(now);

        Claim savedClaim = claimRepository.save(claim);

        ApprovalHistory history = new ApprovalHistory();
        history.setClaim(claim);
        history.setActor(employee);
        history.setAction(ApprovalAction.CREATED);
        history.setActedAt(now);

        approvalHistoryRepository.save(history);

        return claimRepository.save(savedClaim);
    }



    public List<Claim> viewAllClaims(){
        return claimRepository.findAll();
    }

    public Claim viewClaimById(Long id){
        return claimRepository.findById(id).orElseThrow(() ->
                    new IllegalArgumentException("ClaimID not found"));
    }


    @Transactional
    public Claim submitClaim(Long claimId, String username){

        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("ClaimID not found"));


        if (!claim.getEmployee().getUsername().equals(username)) {
            throw new IllegalArgumentException(
                    "You are not authorized to submit this claim");
        }

        if (claim.getStatus() != ClaimStatus.DRAFT) {
            throw new IllegalArgumentException(
                    "Only draft claims can be submitted");
        }

        if (claim.getExpenses() == null || claim.getExpenses().isEmpty()){
            throw new IllegalArgumentException(
                    "A claim must contain at least one expense");
        }

        // Checking mandatory attachment Todo: If Expense
        for (Expense expense : claim.getExpenses())
        {
            if (expense.getCategory().isReceiptRequired() && (expense.getAttachments() == null || expense.getAttachments().isEmpty())){
                throw new IllegalArgumentException("Missing required receipt for expense: " + expense.getDescription() );
            }

        }

        claim.setStatus(ClaimStatus.PENDING_MANAGER_APPROVAL);

        claim.setSubmittedAt(LocalDateTime.now());
        IO.println(claim.getSubmittedAt());

        ApprovalHistory history = new ApprovalHistory();
        history.setClaim(claim);
        history.setActor(claim.getEmployee());
        history.setAction(ApprovalAction.SUBMITTED);
        history.setActedAt(claim.getSubmittedAt());

        approvalHistoryRepository.save(history);

        return claimRepository.save(claim);
    }

    public  List<ApprovalHistory> viewApprovalHistory(Long claimId, String username){

        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Claim not found"));

        if (!claim.getEmployee().getUsername().equals(username)) {
            throw new IllegalArgumentException(
                    "You are not authorized to view this claim"
            );
        }

        return approvalHistoryRepository.findByClaimIdOrderByActedAtAsc(claimId);

    }
public List<Claim> viewPendingClaimsForManager(String username){

        User manager = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (manager.getRole() != Role.MANAGER){
            throw new IllegalArgumentException( "Only managers can view pending claims");
        }

        return claimRepository.findByEmployee_DepartmentAndEmployee_RoleAndStatus(manager.getDepartment(),Role.EMPLOYEE, ClaimStatus.PENDING_MANAGER_APPROVAL);
}

public Claim approveClaimByManager(Long claimId, String username){

        User manager = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (manager.getRole() != Role.MANAGER) {
            throw new IllegalArgumentException("Only managers can approve claims");}

        if (manager.getDepartment() == null || manager.getDepartment().isBlank()) {
            throw new IllegalArgumentException("Manager has no assigned department");}


        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found"));

        if (!manager.getDepartment().equalsIgnoreCase(claim.getEmployee().getDepartment())){
            throw new IllegalArgumentException("You cannot approve claims from another department");
        }

        if (claim.getStatus() != ClaimStatus.PENDING_MANAGER_APPROVAL) {
            throw new IllegalArgumentException(
                    "This claim is not awaiting manager approval"
            );
        }

        claim.setStatus(ClaimStatus.PENDING_FINANCE_REVIEW);

        ApprovalHistory history = new ApprovalHistory();
        history.setClaim(claim);
        history.setActor(manager);
        history.setAction(ApprovalAction.MANAGER_APPROVED);
        history.setActedAt(LocalDateTime.now());

        approvalHistoryRepository.save(history);

        return claimRepository.save(claim);

    }

}
