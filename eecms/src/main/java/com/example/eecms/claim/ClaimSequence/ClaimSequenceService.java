
package com.example.eecms.claim.ClaimSequence;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class ClaimSequenceService {

    private final ClaimSequenceRepository sequenceRepository;

    public ClaimSequenceService(ClaimSequenceRepository sequenceRepository) {
        this.sequenceRepository = sequenceRepository;
    }

    @Transactional
    public String generateClaimNumber() {

        String yearMonth = LocalDate.now()
                .format(DateTimeFormatter.ofPattern("yyyyMM"));

        ClaimSequenceNum sequenceNum =
                sequenceRepository.findByIdForUpdate(yearMonth)
                        .orElseGet(() -> {
                            ClaimSequenceNum newSequence =
                                    new ClaimSequenceNum();

                            newSequence.setYearMonth(yearMonth);
                            newSequence.setLastNumber(0);

                            return newSequence;
                        });

        sequenceNum.setLastNumber(sequenceNum.getLastNumber() + 1);

        sequenceRepository.saveAndFlush(sequenceNum);

        return String.format(
                "CLM-%s-%05d",
                yearMonth,
                sequenceNum.getLastNumber()
        );
    }
}
