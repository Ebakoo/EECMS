import api from "./axiosConfig";

export const getExpensesByClaim = async (claimId) => {
    const response = await api.get(`/claims/${claimId}/expenses`);
    return response.data;
};

export const addExpense = async (claimId, expenseData) => {
    const response = await api.post(
        `/claims/${claimId}/expenses`,
        expenseData
    );
    return response.data;
};

export const updateExpense = async (claimId, expenseId, expenseData) => {
    const response = await api.put(
        `/claims/${claimId}/expenses/${expenseId}`,
        expenseData
    );
    return response.data;
};

export const deleteExpense = async (claimId, expenseId) => {
    const response = await api.delete(`/claims/${claimId}/expenses/${expenseId}`);
    return response.data;
};