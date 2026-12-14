import ClaimApprovalQueue from "../components/ClaimApprovalQueue";
import {
    getFinancePendingClaims,
    financeApproveClaim
} from "../api/approvalApi";

function FinanceClaims() {
    return (
        <ClaimApprovalQueue
            title="Pending Finance Reviews"
            loadClaims={getFinancePendingClaims}
            approveClaim={financeApproveClaim}
            emptyMessage="There are no claims awaiting finance review."
        />
    );
}

export default FinanceClaims;