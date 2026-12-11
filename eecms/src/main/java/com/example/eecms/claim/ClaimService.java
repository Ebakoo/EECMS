package com.example.eecms.claim;

import com.example.eecms.category.Category;
import com.example.eecms.claim.ClaimSequence.ClaimSequenceRepository;
import com.example.eecms.claim.ClaimSequence.ClaimSequenceService;
import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ClaimService {
    public ClaimService(ClaimRepository claimRepository, ClaimSequenceService sequenceService, ClaimSequenceRepository sequenceRepository, UserRepository userRepository) {
        this.claimRepository = claimRepository;
        this.sequenceService = sequenceService;
        this.sequenceRepository = sequenceRepository;
        this.userRepository = userRepository;
    }

    private final ClaimRepository claimRepository;
    private final ClaimSequenceService sequenceService;
    private final ClaimSequenceRepository sequenceRepository;
    private final UserRepository userRepository;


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
        claim.setCreatedAt(LocalDateTime.now());
        return claimRepository.save(claim);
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

        claim.setStatus(ClaimStatus.PENDING_MANAGER_APPROVAL);

        claim.setSubmittedAt(LocalDateTime.now());

        return claimRepository.save(claim);


    }


}
