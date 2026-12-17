
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, getCurrentUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

function Login() {
    const navigate = useNavigate();
    const { setUser } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await login(username, password);

            const user = await getCurrentUser();

            setUser(user);
            console.log("Logged in user:", user);

            navigate("/");
        } catch (err) {
            console.error("Login error:", err);

            if (err.response) {
                setError(
                    `Server error: ${err.response.status} - ${
                        typeof err.response.data === "string"
                            ? err.response.data
                            : JSON.stringify(err.response.data)
                    }`
                );
            } else if (err.request) {
                setError("Could not reach the server. Please check your connection.");
            } else {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 lg:p-8">

            <div className="w-full max-w-6xl min-h-[680px] bg-white rounded-3xl shadow-2xl shadow-slate-300/50 overflow-hidden grid grid-cols-1 lg:grid-cols-2">

                {/* LEFT SIDE - BRANDING */}
                <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-violet-950 to-violet-900 p-12 text-white">

                    {/* Decorative background elements */}
                    <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full border border-white/10" />
                    <div className="absolute -top-20 -right-12 w-72 h-72 rounded-full border border-white/10" />
                    <div className="absolute bottom-[-120px] left-[-100px] w-96 h-96 rounded-full bg-blue-500/20 blur-3xl" />
                    <div className="absolute top-1/2 right-0 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl" />

                    <div className="relative z-10">

                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur">
                                <svg
                                    className="w-7 h-7"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                >
                                    <path d="M4 7.5h16M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
                                    <path d="M8 12h3m-3 4h8m-5-4h5" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold tracking-wide">
                                    EECMS
                                </h1>
                                <p className="text-xs text-blue-200 tracking-widest uppercase">
                                    Expense Management
                                </p>
                            </div>
                        </div>

                    </div>

                    <div className="relative z-10 max-w-md">

                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/10 text-blue-100 text-sm mb-8">
                            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                            Employee Expense Management
                        </div>

                        <h2 className="text-5xl font-bold leading-tight mb-6">
                            Manage expenses.
                            <span className="block text-blue-300">
                                Simplify approvals.
                            </span>
                        </h2>

                        <p className="text-blue-100/80 text-lg leading-relaxed">
                            A centralized platform for submitting, reviewing,
                            and managing employee expense claims with confidence.
                        </p>

                        <div className="mt-12 space-y-5">

                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path d="M9 12l2 2 4-4m5 2a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="font-semibold">Streamlined workflows</p>
                                    <p className="text-sm text-blue-200">From submission to final approval</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path d="M12 3v18m9-9H3m15.5-6.5L5.5 18.5m13 0L5.5 5.5" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="font-semibold">Clear approval process</p>
                                    <p className="text-sm text-blue-200">Manager and finance review stages</p>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between text-sm text-blue-200/70">
                        <span>Employee Expense Claim Management System</span>
                        <span>© {new Date().getFullYear()} EECMS</span>
                    </div>

                </div>


                {/* RIGHT SIDE - LOGIN FORM */}
                <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">

                    {/* Mobile branding */}
                    <div className="lg:hidden text-center mb-10">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 text-white mb-4 shadow-lg shadow-indigo-200">
                            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                <path d="M4 7.5h16M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
                                <path d="M8 12h3m-3 4h8m-5-4h5" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">EECMS</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Employee Expense Management
                        </p>
                    </div>

                    <div className="w-full max-w-md mx-auto">

                        <div className="mb-10">
                            <p className="text-sm font-semibold text-indigo-600 uppercase tracking-widest mb-3">
                                Welcome back
                            </p>

                            <h2 className="text-3xl sm:text-4xl font-bold text-violet-900 tracking-tight">
                                Sign in to your account
                            </h2>

                            <p className="text-slate-500 mt-3">
                                Enter your credentials to access your workspace.
                            </p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">

                            {/* Username */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Username
                                </label>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <path d="M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
                                        </svg>
                                    </div>

                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Enter your username"
                                        autoComplete="username"
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3.5 text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-semibold text-slate-700">
                                        Password
                                    </label>
                                </div>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <rect x="4" y="10" width="16" height="11" rx="2" />
                                            <path d="M8 10V7a4 4 0 1 1 8 0v3" />
                                        </svg>
                                    </div>

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-14 py-3.5 text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 px-4 flex items-center text-slate-400 hover:text-indigo-600 transition"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                                                <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 5 9 7-.3 1.1-1.2 2.5-2.7 3.7M6.2 6.2C3.9 7.7 2.3 10 3 12c.5 1.5 2.1 3.4 4.2 4.9A9.8 9.8 0 0 0 12 19c.8 0 1.6-.1 2.3-.3" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                                <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Error message */}
                            {error && (
                                <div className="flex gap-3 items-start bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
                                    <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 8v4m0 4h.01" />
                                    </svg>
                                    <p className="break-all">{error}</p>
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="group w-full flex items-center justify-center gap-3 bg-violet-900 hover:bg-violet-800 disabled:bg-violet-400 text-white font-semibold py-4 rounded-xl shadow-lg shadow-violet-200 hover:shadow-violet-300 transition-all duration-200 hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                                            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.3" />
                                            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                                        </svg>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign In
                                        <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path d="M5 12h14m-6-6 6 6-6 6" />
                                        </svg>
                                    </>
                                )}
                            </button>

                        </form>

                        <div className="relative my-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center">
                                <span className="bg-white px-4 text-xs text-slate-400 uppercase tracking-widest">
                                    New to EECMS?
                                </span>
                            </div>
                        </div>

                        <Link
                            to="/register"
                            className="w-full flex items-center justify-center border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 font-semibold py-3.5 rounded-xl transition-all duration-200"
                        >
                            Create an account
                        </Link>

                        <p className="text-center text-xs text-slate-400 mt-10">
                            Secure access to your expense management workspace.
                        </p>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Login;
