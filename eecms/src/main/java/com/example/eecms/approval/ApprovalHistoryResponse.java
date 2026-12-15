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

    public Long getId() {
        return id;
    }

    public Long getActorId() {
        return actorId;
    }

    public String getActorName() {
        return actorName;
    }

    public ApprovalAction getAction() {
        return action;
    }

    public String getComment() {
        return comment;
    }

    public LocalDateTime getActedAt() {
        return actedAt;
    }
}
