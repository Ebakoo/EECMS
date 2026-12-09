import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser } from "../api/authApi";


const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkLogin();
    }, []);

    const checkLogin = async () => {
        try {
            const userData = await getCurrentUser();
            setUser(userData);
        } catch (error) {
             if (error.response) {
            console.log(
                "Session check response:",
                error.response.status
            );
        } else {
            console.error(
                "Cannot connect to Spring Boot:",
                error.message
            );
        } 
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ user, setUser, loading, checkLogin }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

