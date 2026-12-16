import api from "./axiosConfig";

export const getDashboard = async () => {
    const response = await api.get("/dashboard");
    return response.data;
};
