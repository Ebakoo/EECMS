package com.example.eecms.claim.ClaimSequence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name= "claim_sequence" )
public class ClaimSequenceNum {

    @Id
    private String yearMonth;

    @Column(nullable = false)
    private long lastNumber;

    public ClaimSequenceNum() {
    }

    public String getYearMonth() {
        return yearMonth;
    }

    public void setYearMonth(String yearMonth) {
        this.yearMonth = yearMonth;
    }

    public long getLastNumber() {
        return lastNumber;
    }

    public void setLastNumber(long lastNumber) {
        this.lastNumber = lastNumber;
    }
}
