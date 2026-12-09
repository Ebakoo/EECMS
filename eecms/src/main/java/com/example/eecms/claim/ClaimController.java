package com.example.eecms.claim;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }
    private final ClaimService claimService;

    @PostMapping
    public ResponseEntity<?> createClaim(@RequestBody Claim claim, Authentication authentication){

        try {
            Claim createdClaim = claimService.createClaim(claim, authentication.getName());
            return ResponseEntity.status(HttpStatus.CREATED).body(createdClaim);
        }
        catch (IllegalArgumentException e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }




}
