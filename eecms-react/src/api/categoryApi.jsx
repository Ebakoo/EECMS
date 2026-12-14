import api from "./axiosConfig";

export const getActiveCategories = async () => {
    const response = await api.get("/categories/active");
    return response.data;
};
