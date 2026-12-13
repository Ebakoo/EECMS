package com.example.eecms.claim;

import com.example.eecms.approval.ApprovalHistory;
import com.example.eecms.approval.ApprovalHistoryResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }
    private final ClaimService claimService;

    @PostMapping
    public ResponseEntity<?> createClaim(@RequestBody Claim claim, Authentication authentication){

        try {
            Claim createdClaim = claimService.createClaim(claim, authentication.getName());
            return ResponseEntity.status(HttpStatus.CREATED).body(createdClaim);
        }
        catch (IllegalArgumentException e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{claimId}/submit")
    ResponseEntity<ClaimResponse> updateClaim(@PathVariable Long claimId, Authentication authentication){

        String username = authentication.getName();
        Claim submittedClaim = claimService.submitClaim(claimId, username);

        return ResponseEntity.ok(new ClaimResponse(submittedClaim));

    }

    //Todo: for testing
    @GetMapping("/{claimId}")
    ResponseEntity<ClaimResponse> viewClaimById(@PathVariable Long claimId){
        Claim claimList = claimService.viewClaimById(claimId);

        return ResponseEntity.ok(new ClaimResponse(claimList));
    }

    @GetMapping("/{claimId}/history")
    public ResponseEntity<List<ApprovalHistoryResponse>> viewApprovalHistory(
            @PathVariable Long claimId, Authentication authentication){

        String username = authentication.getName();

        List<ApprovalHistory> history = claimService.viewApprovalHistory(claimId, username);

        List<ApprovalHistoryResponse> responses = history.stream()
                .map(ApprovalHistoryResponse::new).toList();


        return ResponseEntity.ok(responses);
    }

    @GetMapping("/manager/pending")
    public ResponseEntity<List<ClaimResponse>> viewPendingClaimsForManager(
            Authentication authentication
    ) {

        String username = authentication.getName();

        List<Claim> claims =
                claimService.viewPendingClaimsForManager(username);

        List<ClaimResponse> response = claims.stream()
                .map(ClaimResponse::new)
                .toList();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{claimId}/manager/approve")
    public ResponseEntity<ClaimResponse> approveClaimByManager(@PathVariable Long claimId, Authentication authentication){

        String username = authentication.getName();

        Claim claim = claimService.approveClaimByManager(claimId, username);

        return ResponseEntity.ok(new ClaimResponse(claim));
    }

}
