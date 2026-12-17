import api from "./axiosConfig";

export const getMyClaims = async () => {
    const response = await api.get("/claims/my-claims");
    return response.data;
};

export const createClaim = async (claimData) => {
    const response = await api.post("/claims", claimData);
    return response.data;
};

export const getClaimById = async (id) => {
    const response = await api.get(`/claims/${id}`);
    return response.data;
};

export const submitClaim = async (claimId) => {
    const response = await api.post(`/claims/${claimId}/submit`);
    return response.data;
};

export const rejectClaim = async (claimId, comment) => {
    const response = await api.post(
        `/claims/${claimId}/status/reject`,
        { comment }
    );

    return response.data;
};

export const deleteClaim = async (claimId) => {
    const response = await api.delete(`/claims/${claimId}`);
    return response.data;
};