
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { getRegistered } from "../api/authApi";

function Register() {
    const navigate = useNavigate();

    const [firstName, setFirstName] = useState("");
    const [middleName, setMiddleName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [department, setDepartment] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await getRegistered(
                firstName, middleName, lastName,
                username, password, department
            );

            console.log("User " + username + " registered!");
            navigate("/");
        } catch (err) {
            console.error("Registration error:", err);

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

    const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100";

    const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

    return (
        <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="bg-gradient-to-r from-violet-950 via-violet-950 to-violet-800 px-6 py-8 text-white sm:px-10">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl">
                            👤
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold sm:text-3xl">
                                Create Your Account
                            </h1>
                            <p className="mt-1 text-sm text-violet-100">
                                Enter your information to register.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleRegister} className="space-y-8 p-6 sm:p-10">

                    <section>
                        <div className="mb-5">
                            <h2 className="font-semibold text-slate-800">
                                Personal Information
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Tell us a little about yourself.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label htmlFor="firstName" className={labelClass}>
                                    First Name *
                                </label>
                                <input
                                    id="firstName"
                                    type="text"
                                    value={firstName}
                                    onChange={e => setFirstName(e.target.value)}
                                    placeholder="Enter first name"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="middleName" className={labelClass}>
                                    Middle Name *
                                </label>
                                <input
                                    id="middleName"
                                    type="text"
                                    value={middleName}
                                    onChange={e => setMiddleName(e.target.value)}
                                    placeholder="Enter middle name"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="lastName" className={labelClass}>
                                    Last Name *
                                </label>
                                <input
                                    id="lastName"
                                    type="text"
                                    value={lastName}
                                    onChange={e => setLastName(e.target.value)}
                                    placeholder="Enter last name"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="department" className={labelClass}>
                                    Department *
                                </label>
                                <input
                                    id="department"
                                    type="text"
                                    value={department}
                                    onChange={e => setDepartment(e.target.value)}
                                    placeholder="Enter your department"
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    <div className="border-t border-slate-100" />

                    <section>
                        <div className="mb-5">
                            <h2 className="font-semibold text-slate-800">
                                Account Information
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Choose your login credentials.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label htmlFor="username" className={labelClass}>
                                    Username *
                                </label>
                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    placeholder="Choose a username"
                                    required
                                    autoComplete="username"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="password" className={labelClass}>
                                    Password *
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Create a password"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    className={inputClass}
                                />
                                <p className="mt-2 text-xs text-slate-400">
                                    Use at least 8 characters.
                                </p>
                            </div>
                        </div>
                    </section>

                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            disabled={loading}
                            className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl bg-violet-600 px-8 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Creating Account..." : "Create Account →"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default Register;
