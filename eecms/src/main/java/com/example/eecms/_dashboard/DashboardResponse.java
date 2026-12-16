package com.example.eecms._dashboard;
import com.example.eecms.claim.ClaimResponse;

import java.util.List;
import java.util.Map;

public class DashboardResponse {

    private String role;
    private Map<String, Long> statistics;
    private List<ClaimResponse> claims;

    public DashboardResponse(
            String role,
            Map<String, Long> statistics,
            List<ClaimResponse> claims) {

        this.role = role;
        this.statistics = statistics;
        this.claims = claims;
    }

    public String getRole() {
        return role;
    }

    public Map<String, Long> getStatistics() {
        return statistics;
    }

    public List<ClaimResponse> getClaims() {
        return claims;
    }
}
