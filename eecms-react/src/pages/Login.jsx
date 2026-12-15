
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, getCurrentUser } from "../api/authApi";
import "../App.css";
import { useAuth } from "../context/AuthContext";

function Login() {

    const navigate = useNavigate();
    const { setUser } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            // Authenticate with Spring Boot
            await login(username, password);

            // Get logged-in user's information
            const user = await getCurrentUser();

            setUser(user);
            console.log("Logged in user:", user);

            // Navigate to dashboard
            navigate("/");

        } catch (err) {
    console.error("Login error:", err);

    if (err.response) {
        // Server responded with an HTTP error
        console.log("Status:", err.response.status);
        console.log("Response:", err.response.data);

        setError(
            `Server error: ${err.response.status} - ${
                typeof err.response.data === "string"
                    ? err.response.data
                    : JSON.stringify(err.response.data)
            }`
        );
    } else if (err.request) {
        // Request was sent, but no response was received
        console.log("No response received:", err.request);
        setError("Could not reach the server. Check the browser console.");
    } else {
        // Something went wrong while preparing the request
        console.log("Request setup error:", err.message);
        setError(err.message);
    }
} finally {

            setLoading(false);

        }
    };

    return (

        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">

            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

                <div className="text-center mb-8">

                    <h1 className="text-3xl font-bold text-slate-800">
                        EECMS
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Employee Expense Claim Management System
                    </p>

                </div>

                <form onSubmit={handleLogin} className="space-y-5">

                    <div>

                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Username
                        </label>

                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your username"
                            required
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />

                    </div>

                    <div>

                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />

                    </div>

                    {error && (

                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                            {error}
                        </div>

                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </form>

                <p className="text-center text-sm text-slate-500 mt-8">
                    <a href="/register" className="text-blue-600 hover:underline">
                        Register
                    </a>
                </p>

            </div>

        </div>

    );
}

export default Login;
