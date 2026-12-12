package com.example.eecms.approval;

import java.time.LocalDateTime;

public class ApprovalHistoryResponse {
    private Long id;
    private Long actorId;
    private String actorName;
    private ApprovalAction action;
    private String comment;
    private LocalDateTime actedAt;

    public ApprovalHistoryResponse(ApprovalHistory history) {

        this.id = history.getId();

        this.actorId = history.getActor().getId();

        this.actorName =
                history.getActor().getFirstName() + " " +
                        history.getActor().getMiddleName() + " "
                        + history.getActor().getLastName();

        this.action = history.getAction();
        this.comment = history.getComment();
        this.actedAt = history.getActedAt();
    }
}
