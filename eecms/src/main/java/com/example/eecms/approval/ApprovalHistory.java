package com.example.eecms.approval;

import com.example.eecms.claim.Claim;
import com.example.eecms.user.User;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "forum_approval_history")
public class ApprovalHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "claim_id", nullable = false)
    private Claim claim;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actor_id", nullable = false)
    private User actor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApprovalAction action;

    @Column(length = 2000)
    private String comment;

    @Column(nullable = false)
    private LocalDateTime actedAt;


    public ApprovalHistory(){

    }

    public long getId() {return id;}

    public void setId(long id) {this.id = id;}

    public Claim getClaim() {return claim;}

    public void setClaim(Claim claim) {this.claim = claim;}

    public User getActor() {return actor;}

    public void setActor(User actor) {this.actor = actor;}

    public ApprovalAction getAction() {return action;}

    public void setAction(ApprovalAction action) {this.action = action;}

    public String getComment() {return comment;}

    public void setComment(String comment) {this.comment = comment;}

    public LocalDateTime getActedAt() {return actedAt;}

    public void setActedAt(LocalDateTime actedAt) {this.actedAt = actedAt;}
}
