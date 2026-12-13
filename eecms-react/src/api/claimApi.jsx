import api from "./axiosConfig";

export const getMyClaims = async () => {
    const response = await api.get("/claims/my-claims");
    return response.data;
};

export const createClaim = async (claimData) => {
    const response = await api.post("/claims", claimData);
    return response.data;
};