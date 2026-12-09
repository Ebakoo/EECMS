import api from "./axiosConfig";

export const login = async (username, password) => {
    const response = await api.post("/auth/login", {
         username, password });

         return response.data;
};

export const getRegistered = async (firstName, middleName, lastName,  
                                    username, password, department) =>{
    const response = await api.post("/users/register", {
        firstName, middleName, lastName, username, password, department
    });        
    return response.data;
};


export const getCurrentUser = async () => {
    const response = await api.get("/auth/me");
    return response.data;
};

export const logout = async () => {
    const response = await api.post("/auth/logout");
    return response.data;
};
