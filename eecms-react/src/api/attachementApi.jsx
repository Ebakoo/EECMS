import api from "./axiosConfig";

export const uploadAttachment = async (claimId, expenseId, file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
        `/claims/${claimId}/expenses/${expenseId}/attachments`,
        formData
    );

    return response.data;
};

export const getAttachments = async (claimId, expenseId) => {
    const response = await api.get(
        `/claims/${claimId}/expenses/${expenseId}/attachments`
    );

    return response.data;
};

export const downloadAttachment = async (claimId, expenseId, attachmentId) => {
    const response = await api.get(
        `/claims/${claimId}/expenses/${expenseId}/attachments/${attachmentId}`,
        {
            responseType: "blob"
        }
    );

    return response.data;
};