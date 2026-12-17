
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080/api",
    withCredentials: true
});

let isRedirecting = false;

api.interceptors.response.use(
    response => response,

    error => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || "";

        // Don't redirect when login credentials are incorrect.
        // The initial session check is handled by AuthContext.
        const excludedUrls = [
            "/auth/login",
            "/auth/me",
            "/auth/logout"
        ];

        const isExcluded = excludedUrls.some(url =>
            requestUrl.includes(url)
        );

        if (
            status === 401 &&
            !isExcluded &&
            !isRedirecting &&
            window.location.pathname !== "/login"
        ) {
            isRedirecting = true;

            // The session has expired.
            window.location.replace("/login");
        }

        return Promise.reject(error);
    }
);

export default api;
