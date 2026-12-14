import api from "./axiosConfig";

// Approve a claim
export const approveClaim = async (claimId) => {
    const response = await api.post(
        `/claims/${claimId}/manager/approve`
    );

    return response.data;
};

// Return a claim with a comment
export const returnClaim = async (claimId, comment) => {
    const response = await api.post(
        `/claims/${claimId}/status/return`,
        { comment }
    );

    return response.data;
};