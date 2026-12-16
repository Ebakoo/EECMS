package com.example.eecms.approval;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApprovalHistoryRepository extends JpaRepository<ApprovalHistory , Long> {
    List<ApprovalHistory> findByClaimIdOrderByActedAtAsc(Long claim);
    List<ApprovalHistory> findByClaim_Employee_UsernameOrderByActedAtDesc(String username);
    List<ApprovalHistory> findByActor_UsernameOrderByActedAtDesc(String username);
    List<ApprovalHistory>
    findByClaim_Employee_DepartmentIgnoreCaseOrderByActedAtDesc(String department);
    List<ApprovalHistory> findAllByOrderByActedAtDesc();
    boolean existsByClaim_IdAndActor_Username(Long claimId, String username);


}
