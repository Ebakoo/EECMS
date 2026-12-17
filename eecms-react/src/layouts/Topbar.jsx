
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
        <header className="h-20 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-5 sm:px-8 shadow-sm">

            {/* Welcome */}
            <div>
                <p className="text-sm text-slate-400">
                    Welcome back,
                </p>

                <h2 className="text-xl font-bold text-slate-800">
                    {user?.firstName || "User"}
                </h2>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-3 sm:gap-5">

                <div className="hidden sm:block text-right">
                    <p className="text-sm font-semibold text-slate-700">
                        {user?.firstName} {user?.middleName || ""}
                    </p>

                    <span className="inline-flex items-center px-2.5 py-1 mt-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                        {user?.role?.replaceAll("_", " ")}
                    </span>
                </div>

                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-blue-700 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-indigo-200">
                    {user?.firstName?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="h-9 w-px bg-slate-200 hidden sm:block" />

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-100 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600 font-semibold text-sm transition-all duration-200"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                    </svg>
                    <span className="hidden sm:inline">Logout</span>
                </button>

            </div>
        </header>
    );
}

export default Topbar;
