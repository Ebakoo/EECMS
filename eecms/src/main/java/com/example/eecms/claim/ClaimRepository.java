package com.example.eecms.claim;

import com.example.eecms.user.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClaimRepository extends JpaRepository<Claim, Long> {

    List<Claim> findByEmployee_DepartmentAndEmployee_RoleAndStatus(String department, Role role, ClaimStatus status);
    List<Claim> findByStatus(ClaimStatus status);
    List<Claim> findByEmployee_Username(String username);

    long countByStatus(ClaimStatus status);
    List<Claim> findTop5ByOrderByCreatedAtDesc();

}
