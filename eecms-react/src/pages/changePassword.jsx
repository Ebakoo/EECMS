
import { useState } from "react";
import { changePassword } from "../api/userApi";

function ChangePassword() {
    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (formData.newPassword !== formData.confirmPassword) {
            setError("New passwords do not match.");
            return;
        }

        if (formData.newPassword.length < 8) {
            setError("New password must be at least 8 characters.");
            return;
        }

        try {
            setLoading(true);

            await changePassword({
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword
            });

            setMessage("Password changed successfully!");

            setFormData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
        } catch (err) {
            setError(
                err.response?.data ||
                "Unable to change password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100";

    return (
        <div className="max-w-3xl mx-auto space-y-7">

            <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-2xl">
                    🔐
                </div>

                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                        Change Password
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Keep your account secure by updating your password.
                    </p>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 bg-gradient-to-r from-violet-50 to-indigo-50 px-6 py-5">
                    <h2 className="font-semibold text-slate-800">
                        Password Settings
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Enter your current password and choose a new one.
                    </p>
                </div>

                <div className="p-6 sm:p-8">

                    {message && (
                        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                            <span className="text-lg">✓</span>
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <span className="text-lg">!</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Current Password
                            </label>
                            <input
                                type="password"
                                name="currentPassword"
                                value={formData.currentPassword}
                                onChange={handleChange}
                                required
                                placeholder="Enter your current password"
                                autoComplete="current-password"
                                className={inputClass}
                            />
                        </div>

                        <div className="border-t border-slate-100 pt-5">
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                New Password
                            </label>
                            <input
                                type="password"
                                name="newPassword"
                                value={formData.newPassword}
                                onChange={handleChange}
                                required
                                minLength={8}
                                placeholder="At least 8 characters"
                                autoComplete="new-password"
                                className={inputClass}
                            />
                            <p className="mt-2 text-xs text-slate-400">
                                Your new password must contain at least 8 characters.
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Confirm New Password
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                minLength={8}
                                placeholder="Re-enter your new password"
                                autoComplete="new-password"
                                className={inputClass}
                            />
                        </div>

                        <div className="flex justify-end border-t border-slate-100 pt-6">
                            <button
                                type="submit"
                                disabled={loading}
                                className="rounded-xl bg-violet-600 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? "Changing Password..." : "Update Password →"}
                            </button>
                        </div>

                    </form>
                </div>
            </div>

            <div className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                <span className="text-xl">💡</span>
                <p className="text-sm leading-relaxed text-amber-800">
                    Choose a strong password that you don't use for other accounts.
                    Never share your password with anyone.
                </p>
            </div>

        </div>
    );
}

export default ChangePassword;
