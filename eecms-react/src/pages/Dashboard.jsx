import { useState } from "react";
import { getCurrentUser } from "../api/authApi";

function Dashboard() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const userData = await getCurrentUser();
                setUser(userData);
            } catch (error) {
                console.error("Error fetching user data:", error);
            }
            finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (!user) {
        return <p>Unable to load user information.</p>;
    }
    
   return (
        <div>
            <h1>Dashboard</h1>

            <p>Welcome, {user.firstName}!</p>
            <p>Username: {user.username}</p>
            <p>Role: {user.role}</p>
            <p>Department: {user.department}</p>
        </div>
    );
}

export default Dashboard;