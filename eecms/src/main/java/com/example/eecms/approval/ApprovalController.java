package com.example.eecms.approval;

import com.example.eecms.approval.approvalPdf.ApprovalPdfService;
import com.example.eecms.claim.ClaimService;
import com.example.eecms.user.Role;
import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/approval-history")
public class ApprovalController {

    private final ClaimService claimService;
    private final ApprovalPdfService approvalPdfService;
    private final UserRepository userRepository;

    public ApprovalController(ClaimService claimService, ApprovalPdfService approvalPdfService, UserRepository userRepository) {
        this.claimService = claimService;
        this.approvalPdfService = approvalPdfService;
        this.userRepository = userRepository;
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

    @GetMapping("/claims/{claimId}/pdf")
    public ResponseEntity<byte[]> downloadClaimAuditPdf(
            @PathVariable Long claimId, Authentication authentication){

        String username = authentication.getName();

        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.SUPERADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        ClaimAuditResponse audit = claimService.viewClaimAudit(claimId, username);

        byte[] pdf = approvalPdfService.generateClaimAuditPdf(audit);
        String filename = "Claim-Audit-" + audit.getClaimNumber() + ".pdf";

        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + filename + "\"")
                .body(pdf);

    }

}
