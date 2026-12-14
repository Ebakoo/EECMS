package com.example.eecms.attachment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
    List<Attachment> findByExpense_Id(Long expenseId);
    Optional<Attachment> findByIdAndExpense_Id(Long attachmentId, Long expenseId);
}
