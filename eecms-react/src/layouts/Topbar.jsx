
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { logout } from "../api/authApi";

function Topbar() {

    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            setUser(null);
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <header className="h-16 bg-white border-b flex items-center justify-between px-6">

            <div>
                <h2 className="font-semibold text-slate-800">
                    Welcome, {user.firstName}
                </h2>

                <p className="text-xs text-slate-500">
                    {user.role.replace("_", " ")}
                </p>
            </div>

            <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
            >
                Logout
            </button>

        </header>
    );
}

export default Topbar;
