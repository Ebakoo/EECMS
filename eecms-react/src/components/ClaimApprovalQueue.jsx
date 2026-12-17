
import { useCallback, useEffect, useState } from "react";
import { returnClaim, rejectClaim } from "../api/approvalApi";
import { Link } from "react-router-dom";

function ClaimApprovalQueue({ title, loadClaims, approveClaim, emptyMessage }) {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [processingId, setProcessingId] = useState(null);

    const [returningClaimId, setReturningClaimId] = useState(null);
    const [returnComment, setReturnComment] = useState("");

    const [rejectingClaimId, setRejectingClaimId] = useState(null);
    const [rejectComment, setRejectComment] = useState("");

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
        if (!window.confirm("Are you sure you want to approve this claim?")) return;

        try {
            setProcessingId(claimId);
            setActionError("");

            await approveClaim(claimId);
            setClaims(previous => previous.filter(claim => claim.id !== claimId));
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
            setClaims(previous => previous.filter(claim => claim.id !== claimId));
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

    const handleReject = async (claimId) => {
        if (!rejectComment.trim()) {
            setActionError("Please provide a reason for rejecting the claim.");
            return;
        }

        if (!window.confirm(
            "Are you sure you want to permanently reject this claim? This action cannot be undone."
        )) return;

        try {
            setProcessingId(claimId);
            setActionError("");

            await rejectClaim(claimId, rejectComment.trim());
            setClaims(previous => previous.filter(claim => claim.id !== claimId));
            setRejectingClaimId(null);
            setRejectComment("");
        } catch (err) {
            console.error("Rejecting claim failed:", err);
            setActionError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to reject this claim."
            );
        } finally {
            setProcessingId(null);
        }
    };

    const closeDialogs = () => {
        setReturningClaimId(null);
        setRejectingClaimId(null);
        setReturnComment("");
        setRejectComment("");
        setActionError("");
    };

    if (loading) {
        return (
            <div className="flex min-h-56 items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
                    <p className="text-sm text-slate-500">Loading claims...</p>
                </div>
            </div>
        );
    }

    const activeDialogClaimId = returningClaimId ?? rejectingClaimId;

    return (
        <div className="space-y-6">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-2xl">
                        📝
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                            {title}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {claims.length} claim(s) awaiting your review
                        </p>
                    </div>
                </div>

                <button
                    onClick={fetchClaims}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-violet-50 hover:text-violet-700"
                >
                    ↻ Refresh
                </button>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {actionError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {actionError}
                </div>
            )}

            {claims.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl">
                        ✓
                    </div>
                    <h2 className="font-semibold text-slate-800">
                        All caught up!
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        {emptyMessage}
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                        <h2 className="font-semibold text-slate-800">
                            Claims Awaiting Review
                        </h2>
                        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                            {claims.length} Pending
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">Claim Number</th>
                                    <th className="px-5 py-4">Purpose</th>
                                    <th className="px-5 py-4">Start Date</th>
                                    <th className="px-5 py-4">End Date</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {claims.map(claim => (
                                    <tr key={claim.id} className="transition hover:bg-violet-50/40">
                                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-violet-700">
                                            {claim.claimNumber}
                                        </td>
                                        <td className="max-w-xs px-5 py-4 font-medium text-slate-700">
                                            {claim.purpose}
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                                            {claim.startDate}
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                                            {claim.endDate}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
                                                {claim.status.replaceAll("_", " ")}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                <Link
                                                    to={`/claims/${claim.id}`}
                                                    className="rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50"
                                                >
                                                    View
                                                </Link>

                                                <button
                                                    onClick={() => handleApprove(claim.id)}
                                                    disabled={processingId === claim.id}
                                                    className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                                                >
                                                    {processingId === claim.id ? "Processing..." : "Approve"}
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        setActionError("");
                                                        setReturningClaimId(claim.id);
                                                        setRejectingClaimId(null);
                                                        setReturnComment("");
                                                    }}
                                                    disabled={processingId === claim.id}
                                                    className="rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
                                                >
                                                    Return
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        setActionError("");
                                                        setRejectingClaimId(claim.id);
                                                        setReturningClaimId(null);
                                                        setRejectComment("");
                                                    }}
                                                    disabled={processingId === claim.id}
                                                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeDialogClaimId !== null && activeDialogClaimId !== undefined && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    {returningClaimId !== null ? (
                        <>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-xl">
                                    ↩
                                </div>
                                <div>
                                    <h2 className="font-bold text-orange-700">Return Claim</h2>
                                    <p className="text-sm text-slate-500">
                                        The employee will be able to correct and resubmit this claim.
                                    </p>
                                </div>
                            </div>

                            <textarea
                                value={returnComment}
                                onChange={e => setReturnComment(e.target.value)}
                                rows={4}
                                maxLength={2000}
                                placeholder="Explain what needs to be corrected..."
                                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                            />

                            <div className="mt-4 flex flex-wrap justify-end gap-3">
                                <button
                                    onClick={closeDialogs}
                                    disabled={processingId === returningClaimId}
                                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleReturn(returningClaimId)}
                                    disabled={processingId === returningClaimId || !returnComment.trim()}
                                    className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                                >
                                    {processingId === returningClaimId ? "Returning..." : "Confirm Return"}
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-xl">
                                    !
                                </div>
                                <div>
                                    <h2 className="font-bold text-red-700">Reject Claim</h2>
                                    <p className="text-sm text-slate-500">
                                        Rejection is final. Provide a clear reason.
                                    </p>
                                </div>
                            </div>

                            <textarea
                                value={rejectComment}
                                onChange={e => setRejectComment(e.target.value)}
                                rows={4}
                                maxLength={2000}
                                placeholder="Explain why this claim is being rejected..."
                                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none transition focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-100"
                            />

                            <div className="mt-4 flex flex-wrap justify-end gap-3">
                                <button
                                    onClick={closeDialogs}
                                    disabled={processingId === rejectingClaimId}
                                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleReject(rejectingClaimId)}
                                    disabled={processingId === rejectingClaimId || !rejectComment.trim()}
                                    className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    {processingId === rejectingClaimId ? "Rejecting..." : "Confirm Rejection"}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default ClaimApprovalQueue;
