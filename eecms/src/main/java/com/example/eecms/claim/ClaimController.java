package com.example.eecms.claim;

import com.example.eecms.approval.ApprovalHistory;
import com.example.eecms.approval.ApprovalHistoryResponse;
import jakarta.validation.Valid;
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

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClaim(
            @PathVariable Long id,
            Authentication authentication) {

        String username = authentication.getName();

        claimService.deleteClaim(id, username);

        return ResponseEntity.noContent().build();
    }

    //Todo: for testing
    @GetMapping("/{claimId}")
    ResponseEntity<ClaimResponse> viewClaimById(@PathVariable Long claimId, Authentication authentication){
        String username = authentication.getName();

        Claim claimList = claimService.viewClaimById(claimId, username);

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


    @GetMapping("/finance/pending")
    public ResponseEntity<List<ClaimResponse>> viewPendingClaimsForFinanceOfficer(
                           Authentication authentication) {

        String username = authentication.getName();

        List<Claim> claimList = claimService.viewPendingClaimsForFinanceOfficer(username);

        List<ClaimResponse> response = claimList.stream()
                .map(ClaimResponse::new)
                .toList();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{claimId}/finance/approve")
    public ResponseEntity<ClaimResponse> approveClaimByFinance(@PathVariable Long claimId, Authentication authentication){

        String username = authentication.getName();

        Claim claim = claimService.approveClaimByFinance(claimId, username);

        return ResponseEntity.ok(new ClaimResponse(claim));
    }

    @PostMapping("/{claimId}/status/return")
    public ResponseEntity<ClaimResponse> returnedClaim(
            @PathVariable Long claimId,
            @Valid @RequestBody ClaimReturnRequest returnRequest,
            Authentication authentication){

        String username = authentication.getName();
        Claim claim = claimService.returnedClaim(claimId, username, returnRequest.getComment());

        return ResponseEntity.ok(new ClaimResponse(claim));


    }

    @PostMapping("/{claimId}/status/reject")
    public ResponseEntity<ClaimResponse> rejectClaim(
            @PathVariable Long claimId,
            @Valid @RequestBody ClaimReturnRequest returnRequest,
            Authentication authentication){

        String username = authentication.getName();
        Claim claim = claimService.rejectedClaim(claimId, username, returnRequest.getComment());

        return ResponseEntity.ok(new ClaimResponse(claim));

    }

    @GetMapping("/my-claims")
    public ResponseEntity<List<ClaimResponse>> viewMyClaims(
            Authentication authentication) {

        List<ClaimResponse> claims = claimService
                .viewMyClaims(authentication.getName())
                .stream()
                .map(ClaimResponse::new)
                .toList();

        return ResponseEntity.ok(claims);
    }

}
