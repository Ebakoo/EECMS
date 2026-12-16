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


export const updateCategory = async (id, categoryData) => {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
};

export const deactivateCategory = async (id) => {
    const response = await api.patch(`/categories/${id}/deactivate`);
    return response.data;
};

export const deleteCategory = async (id) => {
    const response = await api.delete(`/categories/${id}/delete`);
    return response.data;
};

