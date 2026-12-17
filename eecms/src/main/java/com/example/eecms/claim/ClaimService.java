package com.example.eecms.claim;

import com.example.eecms.approval.*;
import com.example.eecms.approval.ClaimAuditResponse;
import com.example.eecms.category.Category;
import com.example.eecms.claim.ClaimSequence.ClaimSequenceRepository;
import com.example.eecms.claim.ClaimSequence.ClaimSequenceService;
import com.example.eecms.expense.Expense;
import com.example.eecms.user.Role;
import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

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

        User employee = userRepository.findByUsernameIgnoreCase(username).orElseThrow(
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


    @Transactional
    public void deleteClaim(Long id, String username){

        Claim claim = claimRepository.findById(id).orElseThrow(
                ()-> new IllegalArgumentException("Claim not found"));

        if (!claim.getEmployee().getUsername().equalsIgnoreCase(username)) {
            throw new IllegalArgumentException(
                    "You are not authorized to submit this claim");
        }

        if(claim.getStatus() != ClaimStatus.DRAFT){
            throw new IllegalArgumentException(
                    "Only draft claims can be deleted"
            );
        }

        claimRepository.delete(claim);
        }






    public List<Claim> viewMyClaims(String username){


        return claimRepository.findByEmployee_Username(username);
    }

    public Claim viewClaimById(Long id, String username){

        Claim claim = claimRepository.findById(id).orElseThrow(() ->
                    new IllegalArgumentException("ClaimID not found"));

        validateClaimViewAccess(claim, username);

        return claim;

    }


    @Transactional
    public Claim submitClaim(Long claimId, String username){

        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("ClaimID not found"));


        if (!claim.getEmployee().getUsername().equals(username)) {
            throw new IllegalArgumentException(
                    "You are not authorized to submit this claim");
        }

        boolean isResubmission = claim.getStatus() == ClaimStatus.RETURNED;

        validateClaimEditable(claim);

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
        LocalDateTime now = LocalDateTime.now();

        claim.setStatus(ClaimStatus.PENDING_MANAGER_APPROVAL);

        claim.setSubmittedAt(now);

        IO.println(claim.getSubmittedAt());

        ApprovalHistory history = new ApprovalHistory();

        history.setClaim(claim);
        history.setActor(claim.getEmployee());

        history.setAction( isResubmission
                ? ApprovalAction.RESUBMITTED
                : ApprovalAction.SUBMITTED);

        history.setActedAt(claim.getSubmittedAt());

        approvalHistoryRepository.save(history);

        return claimRepository.save(claim);
    }

    public  List<ApprovalHistory> viewApprovalHistory(Long claimId, String username){

        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Claim not found"));

//        if (!claim.getEmployee().getUsername().equals(username)) {
//            throw new IllegalArgumentException(
//                    "You are not authorized to view this claim"
//            );
//        }
        validateClaimViewAccess(claim, username);

        return approvalHistoryRepository.findByClaimIdOrderByActedAtAsc(claimId);

    }
    public List<ApprovalHistory> viewAllApprovalHistory(String username, String scope){

        User viewer =  userRepository.findByUsernameIgnoreCase(username).orElseThrow(() ->
                        new RuntimeException("User not found"));

        //For employee
        if (viewer.getRole() == Role.EMPLOYEE) {

            return approvalHistoryRepository
                    .findByClaim_Employee_UsernameOrderByActedAtDesc(username);
        }

        //For managers
        if (viewer.getRole() == Role.MANAGER) {

            if ("MY_HISTORY".equalsIgnoreCase(scope)) {

                return approvalHistoryRepository
                        .findByActor_UsernameOrderByActedAtDesc(
                                username
                        );
            }

            if ("DEPARTMENT".equalsIgnoreCase(scope)) {

                if (viewer.getDepartment() == null ||
                        viewer.getDepartment().isBlank()) {

                    throw new IllegalArgumentException(
                            "Your department has not been assigned"
                    );
                }

                return approvalHistoryRepository
                        .findByClaim_Employee_DepartmentIgnoreCaseOrderByActedAtDesc(
                                viewer.getDepartment()
                        );
            }

            throw new IllegalArgumentException(
                    "Invalid approval history scope"
            );
        }

        //For finance officer
        if (viewer.getRole() == Role.FINANCE_OFFICER ||
                viewer.getRole() == Role.SUPERADMIN) {

            return approvalHistoryRepository
                    .findAllByOrderByActedAtDesc();
        }

        throw new AccessDeniedException(
                "You are not authorized to view approval history"
        );

    }


public List<Claim> viewPendingClaimsForManager(String username){

        User manager = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (manager.getRole() != Role.MANAGER){
            throw new IllegalArgumentException( "Only managers can view pending claims");
        }

        return claimRepository.findByEmployee_DepartmentAndEmployee_RoleAndStatus(manager.getDepartment(),Role.EMPLOYEE, ClaimStatus.PENDING_MANAGER_APPROVAL);
}

@Transactional
public Claim approveClaimByManager(Long claimId, String username){

        User manager = userRepository.findByUsernameIgnoreCase(username)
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

    public List<Claim> viewPendingClaimsForFinanceOfficer(String username){

        User financeOfficer = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (financeOfficer.getRole() != Role.FINANCE_OFFICER) {
            throw new IllegalArgumentException(
                    "Only Finance Officers can view pending finance claims"
            );
        }

        return claimRepository.findByStatus(ClaimStatus.PENDING_FINANCE_REVIEW);
    }


    @Transactional
    public Claim approveClaimByFinance(Long claimId, String username){

        User financeOfficer = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (financeOfficer.getRole() != Role.FINANCE_OFFICER) {
            throw new IllegalArgumentException("Only Finance Officers can approve claims");
        }

        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found"));

        if (claim.getStatus() != ClaimStatus.PENDING_FINANCE_REVIEW) {
            throw new IllegalArgumentException("This claim is not awaiting Finance review");
        }

        claim.setStatus(ClaimStatus.APPROVED);
        ApprovalHistory history = new ApprovalHistory();
        history.setClaim(claim);
        history.setActor(financeOfficer);
        history.setAction(ApprovalAction.FINANCE_APPROVED);
        history.setActedAt(LocalDateTime.now());

        approvalHistoryRepository.save(history);

        return claimRepository.save(claim);
    }

    @Transactional
    public Claim returnedClaim(Long claimId, String username, String comment){

        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));


        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found"));

        returnAuthorizationCheck(user, claim);

        if (comment == null || comment.isBlank()) {
            throw new IllegalArgumentException("A return comment is required");
        }

        claim.setStatus(ClaimStatus.RETURNED);

        ApprovalHistory history = new ApprovalHistory();
        history.setClaim(claim);
        history.setActor(user);
        history.setAction(ApprovalAction.RETURNED);
        history.setComment(comment.trim());
        history.setActedAt(LocalDateTime.now());

        approvalHistoryRepository.save(history);

        return claimRepository.save(claim);
    }

@Transactional
    public Claim rejectedClaim(Long claimId, String username, String comment){

        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));


        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found"));

        rejectCheck(user, claim);

        if (comment == null || comment.isBlank()) {
            throw new IllegalArgumentException("A return comment is required");
        }

        claim.setStatus(ClaimStatus.REJECTED);

        ApprovalHistory history = new ApprovalHistory();
        history.setClaim(claim);
        history.setActor(user);
        history.setAction(ApprovalAction.REJECTED);
        history.setComment(comment.trim());
        history.setActedAt(LocalDateTime.now());
        approvalHistoryRepository.save(history);

        return claimRepository.save(claim);
    }

    private void validateClaimEditable(Claim claim) {

        if (claim.getStatus() != ClaimStatus.DRAFT &&
                claim.getStatus() != ClaimStatus.RETURNED) {
            throw new IllegalArgumentException("Only draft or returned claims can be modified");
        }

    }

        private void returnAuthorizationCheck(User user, Claim claim){
            if (user.getRole() == Role.MANAGER) {

                if (claim.getStatus() != ClaimStatus.PENDING_MANAGER_APPROVAL) {
                    throw new IllegalArgumentException(
                            "This claim is not awaiting manager approval");
                }

                if (user.getDepartment() == null ||
                        !user.getDepartment().equalsIgnoreCase(
                                claim.getEmployee().getDepartment())) {
                    throw new IllegalArgumentException(
                            "You cannot return claims from another department");
                }

            }
            else if (user.getRole() == Role.FINANCE_OFFICER) {

                if (claim.getStatus() != ClaimStatus.PENDING_FINANCE_REVIEW) {
                    throw new IllegalArgumentException(
                            "This claim is not awaiting Finance review");
                }
            }

            else {
                throw new IllegalArgumentException(
                        "Only Managers and Finance Officers have this privilege");
            }
        }

    private void rejectCheck(User user, Claim claim){
        if (user.getRole() == Role.MANAGER) {

            if (claim.getStatus() != ClaimStatus.PENDING_MANAGER_APPROVAL) {
                throw new IllegalArgumentException(
                        "This claim is not awaiting manager approval");
            }

            if (user.getDepartment() == null ||
                    !user.getDepartment().equalsIgnoreCase(
                            claim.getEmployee().getDepartment())) {
                throw new IllegalArgumentException(
                        "You cannot reject claims from another department");
            }

        }
        else if (user.getRole() == Role.FINANCE_OFFICER) {

            if (claim.getStatus() != ClaimStatus.PENDING_FINANCE_REVIEW) {
                throw new IllegalArgumentException(
                        "This claim is not awaiting Finance review");
            }
        }

        else {
            throw new IllegalArgumentException(
                    "Only Managers and Finance Officers have this privilege");
        }
    }

    private void validateClaimViewAccess(Claim claim, String username) {

        // Employee owns the claim.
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

    @Transactional(readOnly = true)
    public ClaimAuditResponse viewClaimAudit(Long claimId, String username){

        User viewer = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found"));

        boolean allowed = false;

        if (viewer.getRole() == Role.EMPLOYEE) {

            allowed = claim.getEmployee().getUsername().equals(username);

        }

        else if (viewer.getRole() == Role.MANAGER) {

            boolean sameDepartment =
                    viewer.getDepartment() != null &&
                            !viewer.getDepartment().isBlank() &&
                            claim.getEmployee().getDepartment() != null &&
                            viewer.getDepartment().equalsIgnoreCase(
                                    claim.getEmployee().getDepartment()
                            );

            boolean personallyActed =
                    approvalHistoryRepository
                            .existsByClaim_IdAndActor_Username(claimId, username);

            allowed = sameDepartment || personallyActed;

        }

        else if (viewer.getRole() == Role.FINANCE_OFFICER ||
                viewer.getRole() == Role.SUPERADMIN) {

            allowed = true;
        }

        if (!allowed) {
            throw new AccessDeniedException(
                    "You are not authorized to view this claim audit"
            );
        }

        List<ApprovalHistoryResponse> history =
                approvalHistoryRepository
                        .findByClaimIdOrderByActedAtAsc(claimId)
                        .stream()
                        .map(ApprovalHistoryResponse::new)
                        .toList();

        boolean showCreatedAt = claim.getEmployee().getUsername().equals(username) || viewer.getRole() == Role.SUPERADMIN;
        return new ClaimAuditResponse(claim, history, showCreatedAt);
    }
}
