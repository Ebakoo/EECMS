package com.example.eecms._dashboard;

import com.example.eecms.claim.*;
import com.example.eecms.user.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final ClaimRepository claimRepository;
    private final ClaimService claimService;

    public DashboardService(
            UserRepository userRepository,
            ClaimRepository claimRepository,
            ClaimService claimService) {

        this.userRepository = userRepository;
        this.claimRepository = claimRepository;
        this.claimService = claimService;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(String username) {

        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Map<String, Long> statistics = new HashMap<>();
        List<Claim> claims;

        switch (user.getRole()) {

            case EMPLOYEE:

                claims = claimService.viewMyClaims(username);

                statistics.put("totalClaims", (long) claims.size());
                statistics.put("draftClaims", countStatus(claims, ClaimStatus.DRAFT));
                statistics.put("pendingManagerApproval",
                        countStatus(claims, ClaimStatus.PENDING_MANAGER_APPROVAL));
                statistics.put("pendingFinanceReview",
                        countStatus(claims, ClaimStatus.PENDING_FINANCE_REVIEW));
                statistics.put("returnedClaims", countStatus(claims, ClaimStatus.RETURNED));
                statistics.put("approvedClaims", countStatus(claims, ClaimStatus.APPROVED));
                statistics.put("rejectedClaims", countStatus(claims, ClaimStatus.REJECTED));

                break;

            case MANAGER:

                claims = claimService.viewPendingClaimsForManager(username);

                statistics.put("pendingApproval", (long) claims.size());

                break;

            case FINANCE_OFFICER:

                claims = claimService.viewPendingClaimsForFinanceOfficer(username);

                statistics.put("pendingFinanceReview", (long) claims.size());

                break;

            case SUPERADMIN:

                statistics.put("totalUsers", userRepository.count());
                statistics.put("activeAccounts", userRepository.countByActiveTrue());
                statistics.put("deactivatedAccounts", userRepository.countByActiveFalse());

                statistics.put("employees", userRepository.countByRole(Role.EMPLOYEE));
                statistics.put("managers", userRepository.countByRole(Role.MANAGER));
                statistics.put("financeOfficers",
                        userRepository.countByRole(Role.FINANCE_OFFICER));
                statistics.put("superadmins", userRepository.countByRole(Role.SUPERADMIN));

                statistics.put("departments", userRepository.countDistinctDepartments());

                statistics.put("totalClaims", claimRepository.count());
                statistics.put("draftClaims",
                        claimRepository.countByStatus(ClaimStatus.DRAFT));
                statistics.put("pendingManagerApproval",
                        claimRepository.countByStatus(ClaimStatus.PENDING_MANAGER_APPROVAL));
                statistics.put("pendingFinanceReview",
                        claimRepository.countByStatus(ClaimStatus.PENDING_FINANCE_REVIEW));
                statistics.put("returnedClaims",
                        claimRepository.countByStatus(ClaimStatus.RETURNED));
                statistics.put("approvedClaims",
                        claimRepository.countByStatus(ClaimStatus.APPROVED));
                statistics.put("rejectedClaims",
                        claimRepository.countByStatus(ClaimStatus.REJECTED));

                claims = claimRepository.findTop5ByOrderByCreatedAtDesc();

                break;

            default:
                throw new AccessDeniedException(
                        "You are not authorized to view the dashboard");
        }

        List<ClaimResponse> responseClaims = claims.stream()
                .map(ClaimResponse::new)
                .toList();

        return new DashboardResponse(
                user.getRole().name(),
                statistics,
                responseClaims
        );
    }

    private long countStatus(List<Claim> claims, ClaimStatus status) {
        return claims.stream()
                .filter(claim -> claim.getStatus() == status)
                .count();
    }
}