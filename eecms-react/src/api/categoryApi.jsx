import api from "./axiosConfig";

export const getActiveCategories = async () => {
    const response = await api.get("/categories/active");
    return response.data;
};

export const createCategory = async (categoryData) => {
    const response = await api.post(
        "/categories/create",
        categoryData
    );
    return response.data;
};
