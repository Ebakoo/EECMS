import ClaimApprovalQueue from "../components/ClaimApprovalQueue";
import {
    getManagerPendingClaims,
    managerApproveClaim
} from "../api/approvalApi";

function ManagerClaims() {
    return (
        <ClaimApprovalQueue
            title="Pending Manager Approvals"
            loadClaims={getManagerPendingClaims}
            approveClaim={managerApproveClaim}
            emptyMessage="There are no claims awaiting your approval."
        />
    );
}

export default ManagerClaims;