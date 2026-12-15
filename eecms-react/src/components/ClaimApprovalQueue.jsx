import { useCallback, useEffect, useState } from "react";
import { managerApproveClaim, financeApproveClaim, returnClaim } from "../api/approvalApi";
import { Link } from "react-router-dom";

function ClaimApprovalQueue({
    title,
    loadClaims,
    approveClaim,
    emptyMessage
}) {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");

    const [processingId, setProcessingId] = useState(null);

    const [returningClaimId, setReturningClaimId] = useState(null);
    const [returnComment, setReturnComment] = useState("");

    const fetchClaims = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await loadClaims();
            setClaims(data);
        } catch (err) {
            console.error("Failed to load claims:", err);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to load pending claims."
            );
        } finally {
            setLoading(false);
        }
    }, [loadClaims]);

    useEffect(() => {
        fetchClaims();
    }, [fetchClaims]);

    const handleApprove = async (claimId) => {
        const confirmed = window.confirm(
            "Are you sure you want to approve this claim?"
        );

        if (!confirmed) return;

        try {
            setProcessingId(claimId);
            setActionError("");

            await approveClaim(claimId);

            // Remove the approved claim from this queue.
            setClaims(previous =>
                previous.filter(claim => claim.id !== claimId)
            );
        } catch (err) {
            console.error("Approval failed:", err);

            setActionError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to approve this claim."
            );
        } finally {
            setProcessingId(null);
        }
    };

    const handleReturn = async (claimId) => {
        if (!returnComment.trim()) {
            setActionError("Please provide a reason for returning the claim.");
            return;
        }

        try {
            setProcessingId(claimId);
            setActionError("");

            await returnClaim(claimId, returnComment.trim());

            setClaims(previous =>
                previous.filter(claim => claim.id !== claimId)
            );

            setReturningClaimId(null);
            setReturnComment("");
        } catch (err) {
            console.error("Returning claim failed:", err);

            setActionError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to return this claim."
            );
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return <p className="text-slate-600">Loading claims...</p>;
    }

    return (
        <div className="space-y-6">

            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        {title}
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        {claims.length} claim(s) awaiting your review
                    </p>
                </div>

                <button
                    onClick={fetchClaims}
                    className="px-4 py-2 border rounded-lg hover:bg-slate-50"
                >
                    Refresh
                </button>
            </div>

            {error && (
                <p className="p-3 bg-red-50 text-red-700 rounded-lg">
                    {error}
                </p>
            )}

            {actionError && (
                <p className="p-3 bg-red-50 text-red-700 rounded-lg">
                    {actionError}
                </p>
            )}

            {claims.length === 0 ? (
                <div className="bg-white p-8 rounded-lg shadow-sm text-center">
                    <p className="text-slate-500">
                        {emptyMessage}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-sm overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="p-4">Claim Number</th>
                                <th className="p-4">Purpose</th>
                                <th className="p-4">Start Date</th>
                                <th className="p-4">End Date</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y">

                            {claims.map(claim => (
                                <tr key={claim.id}>

                                    <td className="p-4 font-medium">
                                        {claim.claimNumber}
                                    </td>

                                    <td className="p-4">
                                        {claim.purpose}
                                    </td>

                                    <td className="p-4">
                                        {claim.startDate}
                                    </td>

                                    <td className="p-4">
                                        {claim.endDate}
                                    </td>

                                    <td className="p-4">
                                        <span className="px-2 py-1 rounded bg-amber-100 text-amber-800 text-xs">
                                            {claim.status}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        <div className="flex flex-wrap gap-2">

                                          {/* View claim details */}
                                            <Link to={`/claims/${claim.id}`}
                                            className="px-3 py-2 text-blue-600 border border-blue-200 rounded hover:bg-blue-50">
                                            View Details
                                            </Link>

                                            <button
                                                onClick={() => handleApprove(claim.id)}
                                                disabled={processingId === claim.id}
                                                className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                                            >
                                                {processingId === claim.id
                                                    ? "Processing..."
                                                    : "Approve"}
                                            </button>

                                            <button
                                                onClick={() => {
                                                    setActionError("");
                                                    setReturningClaimId(claim.id);
                                                    setReturnComment("");
                                                }}
                                                disabled={processingId === claim.id}
                                                className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                                            >
                                                Return
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}

                        </tbody>
                    </table>
                </div>
            )}

            {/* Return comment dialog */}
            {returningClaimId !== null && (
                <div className="bg-white border rounded-lg shadow-sm p-5 space-y-4">

                    <h2 className="font-semibold text-lg">
                        Return Claim
                    </h2>

                    <p className="text-sm text-slate-600">
                        Explain why this claim is being returned.
                    </p>

                    <textarea
                        value={returnComment}
                        onChange={e => setReturnComment(e.target.value)}
                        rows={4}
                        placeholder="Enter the reason for returning this claim..."
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <div className="flex gap-3">

                        <button
                            onClick={() => handleReturn(returningClaimId)}
                            disabled={
                                processingId === returningClaimId ||
                                !returnComment.trim()
                            }
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                        >
                            {processingId === returningClaimId
                                ? "Returning..."
                                : "Confirm Return"}
                        </button>

                        <button
                            onClick={() => {
                                setReturningClaimId(null);
                                setReturnComment("");
                                setActionError("");
                            }}
                            disabled={processingId === returningClaimId}
                            className="px-4 py-2 border rounded-lg hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default ClaimApprovalQueue;