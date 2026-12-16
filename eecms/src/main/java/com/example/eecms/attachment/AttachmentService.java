package com.example.eecms.attachment;

import com.example.eecms.claim.Claim;
import com.example.eecms.claim.ClaimRepository;
import com.example.eecms.claim.ClaimStatus;
import com.example.eecms.expense.Expense;
import com.example.eecms.expense.ExpenseRepository;
import com.example.eecms.user.Role;
import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
public class AttachmentService {

    public AttachmentService(AttachmentRepository attachmentRepository, ClaimRepository claimRepository, ExpenseRepository expenseRepository, UserRepository userRepository) {
        this.attachmentRepository = attachmentRepository;
        this.claimRepository = claimRepository;
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    private final AttachmentRepository attachmentRepository;
    private final ClaimRepository claimRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public AttachmentResponse uploadAttachment(Long claimId, Long expenseId,
                                               MultipartFile file, String username) throws IOException {

        Claim claim = claimRepository.findById(claimId).orElseThrow(() ->
                new RuntimeException("Claim not found"));

        if (!claim.getEmployee().getUsername().equals(username)) {
            throw new RuntimeException("You cannot modify this claim");
        }

        if (claim.getStatus() != ClaimStatus.DRAFT) {
            throw new RuntimeException(
                    "Attachments can only be added to draft claims");
        }

        Expense expense = expenseRepository.findByIdAndClaimId(expenseId, claimId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select a file");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new RuntimeException(
                    "File size cannot exceed 10 MB");
        }

        //Content Type validation.
        byte[] fileData = file.getBytes();
        String contentType = detectContentType(fileData);
        if (contentType == null) {
            throw new RuntimeException(
                    "Only PDF, JPG and PNG files are allowed");
        }

        Attachment newAttachment = new Attachment();

        newAttachment.setExpense(expense);
        newAttachment.setFileName(file.getOriginalFilename());
        newAttachment.setContentType(contentType);
        newAttachment.setFileData(file.getBytes());

        Attachment savedAttachment = attachmentRepository.save(newAttachment);

        return new AttachmentResponse(
                savedAttachment.getId(),
                savedAttachment.getFileName(),
                savedAttachment.getContentType());
    }


    private String detectContentType(byte[] data) {

        // Todo: PDF: %PDF-
        if (data.length >= 5
                && data[0] == '%'
                && data[1] == 'P'
                && data[2] == 'D'
                && data[3] == 'F'
                && data[4] == '-') {
            return "application/pdf";
        }

        // Todo: PNG signature
        if (data.length >= 8
                && (data[0] & 0xFF) == 0x89
                && data[1] == 'P'
                && data[2] == 'N'
                && data[3] == 'G'
                && (data[4] & 0xFF) == 0x0D
                && (data[5] & 0xFF) == 0x0A
                && (data[6] & 0xFF) == 0x1A
                && (data[7] & 0xFF) == 0x0A) {
            return "image/png";
        }

        // Todo: JPEG signature
        if (data.length >= 3
                && (data[0] & 0xFF) == 0xFF
                && (data[1] & 0xFF) == 0xD8
                && (data[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }

        return null;
    }

    public List<AttachmentResponse> getAttachments(Long claimId, Long expenseId, String username){
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found"));

        if (!claim.getEmployee().getUsername().equals(username)) {
            throw new RuntimeException("You cannot view this claim");
        }

        expenseRepository.findByIdAndClaimId(expenseId, claimId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        return attachmentRepository.findByExpense_Id(expenseId)
                .stream().map(attach -> new AttachmentResponse(
                        attach.getId(),
                        attach.getFileName(),
                        attach.getContentType()
                )).toList();
    }

    public Attachment getAttachment(
            Long claimId, Long expenseId, Long attachmentId, String username) {

        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found"));

        validateClaimViewAccess(claim, username);

        expenseRepository.findByIdAndClaimId(expenseId, claimId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        return attachmentRepository
                .findByIdAndExpense_Id(attachmentId, expenseId)
                .orElseThrow(() -> new RuntimeException("Attachment not found"));
    }

    private void validateClaimViewAccess(Claim claim, String username) {

        if (claim.getEmployee().getUsername().equals(username)) {
            return;
        }

        User viewer = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean managerAccess =
                viewer.getRole() == Role.MANAGER &&
                        claim.getStatus() == ClaimStatus.PENDING_MANAGER_APPROVAL &&
                        viewer.getDepartment() != null &&
                        !viewer.getDepartment().isBlank() &&
                        Objects.equals(
                                viewer.getDepartment(),
                                claim.getEmployee().getDepartment()
                        );

        boolean financeAccess =
                viewer.getRole() == Role.FINANCE_OFFICER &&
                        claim.getStatus() == ClaimStatus.PENDING_FINANCE_REVIEW;

        if (!managerAccess && !financeAccess) {
            throw new RuntimeException("You cannot view this claim");
        }
    }

}