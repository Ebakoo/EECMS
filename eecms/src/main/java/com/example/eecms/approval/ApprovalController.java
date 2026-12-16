package com.example.eecms.approval;

import com.example.eecms.claim.ClaimService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/approval-history")
public class ApprovalController {

    private final ClaimService claimService;

    public ApprovalController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @GetMapping
    public ResponseEntity<?> viewApprovalHistory(
            @RequestParam(required = false) String scope,
            Authentication authentication) {

        String username = authentication.getName();

        try {
            List<ApprovalHistory> history =
                    claimService.viewAllApprovalHistory(username, scope);

            List<ApprovalHistoryResponse> response = history.stream()
                    .map(ApprovalHistoryResponse::new)
                    .toList();

            return ResponseEntity.ok(response);

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }


    @GetMapping("/claims/{claimId}")
    public ResponseEntity<?> viewClaimAudit(
            @PathVariable Long claimId,
            Authentication authentication) {

        ClaimAuditResponse response = claimService.viewClaimAudit(
                claimId,
                authentication.getName()
        );

        return ResponseEntity.ok(response);
    }

}
