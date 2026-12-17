import api from "./axiosConfig";

// Manager: retrieve claims awaiting approval
export const getManagerPendingClaims = async () => {
    const response = await api.get("/claims/manager/pending");
    return response.data;
};

// Finance: retrieve claims awaiting review
export const getFinancePendingClaims = async () => {
    const response = await api.get("/claims/finance/pending");
    return response.data;
};

// Manager: approve claim
export const managerApproveClaim = async (claimId) => {
    const response = await api.post(
        `/claims/${claimId}/manager/approve`
    );
    return response.data;
};

// Finance: approve claim
export const financeApproveClaim = async (claimId) => {
    const response = await api.post(
        `/claims/${claimId}/finance/approve`
    );
    return response.data;
};

// Manager or Finance: return claim
export const returnClaim = async (claimId, comment) => {
    const response = await api.post(
        `/claims/${claimId}/status/return`,
        { comment }
    );
    return response.data;
};

export const rejectClaim = async (claimId, comment) => {
    const response = await api.post(
        `/claims/${claimId}/status/reject`,
        { comment }
    );

    return response.data;
};

export const getApprovalHistory = async (claimId) => {
    const response = await api.get(`/claims/${claimId}/history`);
    return response.data;
};

export const getAllApprovalHistory = async (scope) => {
    const response = await api.get("/approval-history", {
        params: scope ? { scope } : {}
    });

    return response.data;
};


export const getClaimAudit = async (claimId) => {
    const response = await api.get(
        `/approval-history/claims/${claimId}`
    );

    return response.data;
};


export const downloadClaimAuditPdf = async (claimId) => {

    const response = await api.get(
        `/approval-history/claims/${claimId}/pdf`,
        {
            responseType: "blob"
        }
    );

    const url = window.URL.createObjectURL(
        new Blob([response.data], {
            type: "application/pdf"
        })
    );

    const link = document.createElement("a");

    link.href = url;
    link.download = `Claim-Audit-${claimId}.pdf`;

    document.body.appendChild(link);
    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);
};

