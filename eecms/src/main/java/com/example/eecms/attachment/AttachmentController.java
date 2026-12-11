package com.example.eecms.attachment;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/claims/{claimId}/expenses/{expenseId}/attachments")
public class AttachmentController {
    public AttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }
    private final AttachmentService attachmentService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResponseEntity<AttachmentResponse> uploadAttachment(
            @PathVariable Long claimId, @PathVariable Long expenseId,
            @RequestParam("file")MultipartFile file, Authentication authentication
            ) throws IOException {

        String username = authentication.getName();

        AttachmentResponse attachmentResponse = attachmentService.
                uploadAttachment(claimId, expenseId, file, username);


        return ResponseEntity.status(HttpStatus.CREATED).body(attachmentResponse);
    }

}
