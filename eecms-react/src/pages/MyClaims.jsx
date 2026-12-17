
import { useEffect, useState } from "react";
import { getMyClaims } from "../api/claimApi";
import { useNavigate } from "react-router-dom";

function MyClaims() {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchClaims = async () => {
            try {
                const data = await getMyClaims();
                setClaims(data);
            } catch (err) {
                console.error("Error fetching claims:", err);
                setError("Unable to load your claims.");
            } finally {
                setLoading(false);
            }
        };

        fetchClaims();
    }, []);

    const filteredClaims = selectedStatus === "ALL"
        ? claims
        : claims.filter(claim => claim.status === selectedStatus);

    const formatStatus = (status) => {
        return status.replaceAll("_", " ");
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "DRAFT":
                return "bg-slate-100 text-slate-600 ring-slate-200";

            case "PENDING_MANAGER_APPROVAL":
            case "PENDING_FINANCE_REVIEW":
                return "bg-amber-50 text-amber-700 ring-amber-200";

            case "RETURNED":
                return "bg-red-50 text-red-700 ring-red-200";

            case "APPROVED":
                return "bg-green-50 text-green-700 ring-green-200";

            case "REJECTED":
                return "bg-gray-100 text-gray-700 ring-gray-200";

            default:
                return "bg-blue-50 text-blue-700 ring-blue-200";
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600"></div>
                    <p className="text-sm text-slate-500">Loading your claims...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-7">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-2xl">
                        📋
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                            My Claims
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            View and track all your expense claims.
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => navigate("/claims/create")}
                    className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700"
                >
                    + Create New Claim
                </button>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Claim Records
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Showing {filteredClaims.length} of {claims.length} claims
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <label
                            htmlFor="statusFilter"
                            className="whitespace-nowrap text-sm font-medium text-slate-600"
                        >
                            Status:
                        </label>

                        <select
                            id="statusFilter"
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="min-w-44 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                        >
                            <option value="ALL">All Claims</option>
                            <option value="DRAFT">Draft</option>
                            <option value="PENDING_MANAGER_APPROVAL">Pending Manager Approval</option>
                            <option value="PENDING_FINANCE_REVIEW">Pending Finance Review</option>
                            <option value="RETURNED">Returned</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>
                </div>

                {error ? null : filteredClaims.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl">
                            📂
                        </div>
                        <h3 className="font-semibold text-slate-700">
                            {claims.length === 0
                                ? "No claims yet"
                                : "No matching claims"}
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                            {claims.length === 0
                                ? "Create your first expense claim to get started."
                                : "Try selecting a different status filter."}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Claim Number</th>
                                    <th className="px-6 py-4 font-semibold">Purpose</th>
                                    <th className="px-6 py-4 font-semibold">Start Date</th>
                                    <th className="px-6 py-4 font-semibold">End Date</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {filteredClaims.map(claim => (
                                    <tr
                                        key={claim.id}
                                        className="transition hover:bg-violet-50/40"
                                    >
                                        <td className="whitespace-nowrap px-6 py-4 font-semibold text-violet-700">
                                            {claim.claimNumber}
                                        </td>

                                        <td className="max-w-xs px-6 py-4 font-medium text-slate-700">
                                            {claim.purpose}
                                        </td>

                                        <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                                            {claim.startDate}
                                        </td>

                                        <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                                            {claim.endDate}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(claim.status)}`}>
                                                {formatStatus(claim.status)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => navigate(`/claims/${claim.id}`)}
                                                className="rounded-lg px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                                            >
                                                View Details →
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-3">
                    <p className="text-xs text-slate-400">
                        Expense Claim Management System
                    </p>
                </div>

            </div>
        </div>
    );
}

export default MyClaims;
