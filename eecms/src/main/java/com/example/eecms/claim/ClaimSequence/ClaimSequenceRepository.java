package com.example.eecms.claim.ClaimSequence;


import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ClaimSequenceRepository extends JpaRepository<ClaimSequenceNum, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ClaimSequenceNum s WHERE s.yearMonth = :yearMonth")
    Optional<ClaimSequenceNum> findByIdForUpdate(
            @Param("yearMonth") String yearMonth
    );

}
