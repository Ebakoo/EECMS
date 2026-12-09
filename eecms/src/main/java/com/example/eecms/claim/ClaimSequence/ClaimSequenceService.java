package com.example.eecms.claim.ClaimSequence;

import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class ClaimSequenceService {

    public ClaimSequenceService(ClaimSequenceRepository sequenceRepository) {
        this.sequenceRepository = sequenceRepository;
    }
    private final ClaimSequenceRepository sequenceRepository;


    public String generateClaimNumber(){
        String yearMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"));

        ClaimSequenceNum sequenceNum = sequenceRepository.findById(yearMonth)
                .orElseGet(()-> {
                    ClaimSequenceNum newSequence = new ClaimSequenceNum();

                    newSequence.setYearMonth(yearMonth);
                    newSequence.setLastNumber(0);

                    return newSequence;
                });
        sequenceNum.setLastNumber(sequenceNum.getLastNumber() + 1);
        sequenceRepository.save(sequenceNum);

        return  String.format(
                "CLM-%s-%05d", yearMonth, sequenceNum.getLastNumber());
    }

}
