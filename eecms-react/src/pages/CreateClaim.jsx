
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createClaim } from "../api/claimApi";

function CreateClaim() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        purpose: "",
        destination: "",
        startDate: "",
        endDate: "",
        description: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.startDate > formData.endDate) {
            setError("End date cannot be earlier than start date.");
            return;
        }

        try {
            setLoading(true);
            await createClaim(formData);
            navigate("/claims");
        } catch (err) {
            console.error("Error creating claim:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Unable to create claim. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100";

    return (
        <div className="mx-auto max-w-4xl space-y-7">

            <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-2xl">
                    📄
                </div>

                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                        Create New Claim
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Start a new expense claim by providing the basic details.
                    </p>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 bg-gradient-to-r from-violet-50 to-indigo-50 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-violet-600 shadow-sm">
                            ✦
                        </div>
                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Claim Information
                            </h2>
                            <p className="text-xs text-slate-500">
                                Fields marked with * are required.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">

                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <span className="mr-2 font-bold">!</span>
                            {String(error)}
                        </div>
                    )}

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Purpose <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="purpose"
                            value={formData.purpose}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Business trip, client meeting, training..."
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Destination <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="destination"
                            value={formData.destination}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Addis Ababa"
                            className={inputClass}
                        />
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-5">
                        <h3 className="mb-4 text-sm font-semibold text-slate-700">
                            Travel Period
                        </h3>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Start Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    End Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleChange}
                                    required
                                    min={formData.startDate || undefined}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Additional Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="5"
                            placeholder="Provide any additional details that may help reviewers understand this claim..."
                            className={`${inputClass} resize-y`}
                        />
                        <p className="mt-2 text-xs text-slate-400">
                            Optional. You can provide more details about the purpose of this claim.
                        </p>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => navigate("/claims")}
                            disabled={loading}
                            className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl bg-violet-600 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Creating..." : "Create Claim →"}
                        </button>
                    </div>

                </form>
            </div>

            <p className="text-center text-xs text-slate-400">
                Your claim will initially be saved as a draft.
            </p>

        </div>
    );
}

export default CreateClaim;
