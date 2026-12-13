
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

    return (
        <div className="max-w-4xl mx-auto space-y-6">

            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Create New Claim
                </h1>

                <p className="text-slate-500 mt-1">
                    Enter the basic information for your expense claim.
                </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">

                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5">
                        {String(error)}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Purpose */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Purpose
                        </label>

                        <input
                            type="text"
                            name="purpose"
                            value={formData.purpose}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Business trip"
                            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Destination */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Destination
                        </label>

                        <input
                            type="text"
                            name="destination"
                            value={formData.destination}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Addis Ababa"
                            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Start Date
                            </label>

                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                                className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                End Date
                            </label>

                            <input
                                type="date"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                required
                                min={formData.startDate || undefined}
                                className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Provide additional details about this claim..."
                            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">

                        <button
                            type="button"
                            onClick={() => navigate("/claims")}
                            disabled={loading}
                            className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? "Creating..." : "Create Claim"}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}

export default CreateClaim;
