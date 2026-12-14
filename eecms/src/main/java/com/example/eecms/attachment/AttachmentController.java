package com.example.eecms.attachment;

import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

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

    @GetMapping
    ResponseEntity<List<AttachmentResponse>> getAttachments(
            @PathVariable Long claimId,
            @PathVariable Long expenseId,
            Authentication authentication) {

        String username = authentication.getName();

        List<AttachmentResponse> attachments =
                attachmentService.getAttachments(claimId, expenseId, username);

        return ResponseEntity.ok(attachments);
    }


    @GetMapping("/{attachmentId}")
    ResponseEntity<byte[]> downloadAttachment(
            @PathVariable Long claimId,
            @PathVariable Long expenseId,
            @PathVariable Long attachmentId,
            Authentication authentication) {

        String username = authentication.getName();

        Attachment attachment = attachmentService.getAttachment(
                claimId, expenseId, attachmentId, username);

        HttpHeaders headers = new HttpHeaders();

        headers.setContentType(
                MediaType.parseMediaType(attachment.getContentType()));

        headers.setContentDisposition(
                ContentDisposition.attachment()
                        .filename(attachment.getFileName(), StandardCharsets.UTF_8)
                        .build()
        );

        return new ResponseEntity<>(
                attachment.getFileData(),
                headers,
                HttpStatus.OK
        );
    }

}
