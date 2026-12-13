package com.example.eecms.claim;

import jakarta.validation.constraints.NotBlank;

public class ClaimReturnRequest {
    @NotBlank(message = "A return comment is required")
    private String comment;

    public String getComment() {return comment;}
    public void setComment(String comment) {this.comment = comment;}
}
