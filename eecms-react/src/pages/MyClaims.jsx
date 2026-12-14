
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
                return "bg-slate-100 text-slate-700";

            case "PENDING_MANAGER_APPROVAL":
            case "PENDING_FINANCE_REVIEW":
                return "bg-amber-100 text-amber-700";

            case "RETURNED":
                return "bg-red-100 text-red-700";

            case "APPROVED":
                return "bg-green-100 text-green-700";

            case "REJECTED":
                return "bg-gray-200 text-gray-700";

            default:
                return "bg-blue-100 text-blue-700";
        }
    };

    if (loading) {
        return <p className="text-slate-500">Loading claims...</p>;
    }

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    My Claims
                </h1>

                <p className="text-slate-500 mt-1">
                    View and track all your expense claims.
                </p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                    {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm p-6">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            Claim Records
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            {filteredClaims.length} claim(s) found
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="statusFilter"
                            className="block text-sm font-medium text-slate-600 mb-1"
                        >
                            Filter by status
                        </label>

                        <select
                            id="statusFilter"
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="ALL">All Claims</option>
                            <option value="DRAFT">Draft</option>
                            <option value="PENDING_MANAGER_APPROVAL">
                                Pending Manager Approval
                            </option>
                            <option value="PENDING_FINANCE_REVIEW">
                                Pending Finance Review
                            </option>
                            <option value="RETURNED">Returned</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>

                </div>

                {error ? null : filteredClaims.length === 0 ? (
                    <div className="text-center py-10">
                        <p className="text-slate-500">
                            {claims.length === 0
                                ? "You haven't created any claims yet."
                                : "No claims found with this status."}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-3">Claim Number</th>
                                    <th className="p-3">Purpose</th>
                                    <th className="p-3">Start Date</th>
                                    <th className="p-3">End Date</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredClaims.map(claim => (
                                    <tr
                                        key={claim.id}
                                        className="border-t hover:bg-slate-50"
                                    >
                                        <td className="p-3 font-medium text-slate-800">
                                            {claim.claimNumber}
                                        </td>

                                        <td className="p-3 text-slate-600">
                                            {claim.purpose}
                                        </td>

                                        <td className="p-3 text-slate-600">
                                            {claim.startDate}
                                        </td>

                                        <td className="p-3 text-slate-600">
                                            {claim.endDate}
                                        </td>

                                        <td className="p-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(claim.status)}`}>
                                                {formatStatus(claim.status)}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <button
                                                onClick={() => navigate(`/claims/${claim.id}`)} 
                                                className="text-blue-500 hover:text-blue-700"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>
        </div>
    );
}

export default MyClaims;
