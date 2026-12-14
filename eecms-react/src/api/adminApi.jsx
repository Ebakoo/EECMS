
import api from "./axiosConfig";

// Get all registered users
export const getAllUsers = async () => {
    const response = await api.get("/users/admin/users");
    return response.data;
};

// Change a user's role
export const changeUserRole = async (userId, role) => {
    const response = await api.patch(
        `/users/${userId}/role`,
        { role }
    );
    return response.data;
};

// Change a user's department
export const changeUserDepartment = async (userId, department) => {
    const response = await api.put(
        `/users/${userId}/department`,
        { department }
    );
    return response.data;
};

// Activate or deactivate a user account
export const changeUserStatus = async (userId, active) => {
    const response = await api.patch(
        `/users/${userId}/status`,
        active,
        {
            headers: {
                "Content-Type": "application/json"
            }
        }
    );
    return response.data;
};
