package com.example.eecms.user;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsernameIgnoreCase(String username);
    boolean existsByUsernameIgnoreCase(String username);
    boolean existsByRole(Role role);

    long countByActiveTrue();
    long countByActiveFalse();
    long countByRole(Role role);
    long countByDepartmentIsNotNullAndDepartmentNot(String department);

    @Query("""
    SELECT COUNT(DISTINCT u.department)
    FROM User u
    WHERE u.department IS NOT NULL
    AND TRIM(u.department) <> ''
    """)
    long countDistinctDepartments();

}
