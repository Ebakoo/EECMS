
import { useCallback, useEffect, useState } from "react";
import { returnClaim, rejectClaim } from "../api/approvalApi";
import { Link } from "react-router-dom";
import Modal from "../components/Modal";

function ClaimApprovalQueue({
    title,
    loadClaims,
    approveClaim,
    emptyMessage
}) {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    const [modal, setModal] = useState(null);

    const [returnComment, setReturnComment] = useState("");
    const [rejectComment, setRejectComment] = useState("");

    const fetchClaims = useCallback(async () => {
        try {
            setLoading(true);

            const data = await loadClaims();
            setClaims(data);
        } catch (err) {
            console.error("Failed to load claims:", err);

            setModal({
                type: "notice",
                title: "Loading Failed",
                status: "error",
                description:
                    typeof err.response?.data === "string"
                        ? err.response.data
                        : err.response?.data?.message ||
                          "Unable to load pending claims."
            });
        } finally {
            setLoading(false);
        }
    }, [loadClaims]);

    useEffect(() => {
        fetchClaims();
    }, [fetchClaims]);

    const closeModal = () => {
        if (processingId !== null) return;

        setModal(null);
        setReturnComment("");
        setRejectComment("");
    };

    const showNotice = (title, description, status = "success") => {
        setModal({
            type: "notice",
            title,
            description,
            status
        });
    };

    // Open approval confirmation
    const handleApprove = (claimId) => {
        setModal({
            type: "confirm",
            action: "approve",
            claimId,
            title: "Approve Claim",
            description:
                "Are you sure you want to approve this claim? It will proceed to the next approval stage."
        });
    };

    // Open return popup
    const handleOpenReturn = (claimId) => {
        setReturnComment("");

        setModal({
            type: "return",
            action: "return",
            claimId,
            title: "Return Claim"
        });
    };

    // Open rejection popup
    const handleOpenReject = (claimId) => {
        setRejectComment("");

        setModal({
            type: "reject",
            action: "reject",
            claimId,
            title: "Reject Claim"
        });
    };

    // Approve claim
    const handleApproveConfirm = async (claimId) => {
        try {
            setProcessingId(claimId);

            await approveClaim(claimId);

            setClaims(previous =>
                previous.filter(claim => claim.id !== claimId)
            );

            showNotice(
                "Claim Approved",
                "The claim has been approved successfully."
            );
        } catch (err) {
            console.error("Approval failed:", err);

            showNotice(
                "Approval Failed",
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to approve this claim.",
                "error"
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Return claim
    const handleReturn = async (claimId) => {
        if (!returnComment.trim()) {
            showNotice(
                "Comment Required",
                "Please provide a reason for returning the claim.",
                "error"
            );
            return;
        }

        try {
            setProcessingId(claimId);

            await returnClaim(claimId, returnComment.trim());

            setClaims(previous =>
                previous.filter(claim => claim.id !== claimId)
            );

            showNotice(
                "Claim Returned",
                "The claim has been returned to the employee successfully."
            );

            setReturnComment("");
        } catch (err) {
            console.error("Returning claim failed:", err);

            showNotice(
                "Return Failed",
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to return this claim.",
                "error"
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Reject claim
    const handleReject = async (claimId) => {
        if (!rejectComment.trim()) {
            showNotice(
                "Comment Required",
                "Please provide a reason for rejecting the claim.",
                "error"
            );
            return;
        }

        try {
            setProcessingId(claimId);

            await rejectClaim(claimId, rejectComment.trim());

            setClaims(previous =>
                previous.filter(claim => claim.id !== claimId)
            );

            showNotice(
                "Claim Rejected",
                "The claim has been permanently rejected."
            );

            setRejectComment("");
        } catch (err) {
            console.error("Rejecting claim failed:", err);

            showNotice(
                "Rejection Failed",
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to reject this claim.",
                "error"
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Handle modal confirmation
    const handleModalConfirm = async () => {
        if (!modal) return;

        const { action, claimId } = modal;

        if (action === "approve") {
            await handleApproveConfirm(claimId);
        } else if (action === "return") {
            await handleReturn(claimId);
        } else if (action === "reject") {
            await handleReject(claimId);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-56 items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
                    <p className="text-sm text-slate-500">
                        Loading claims...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Header */}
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
                    type="button"
                    onClick={fetchClaims}
                    disabled={loading}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-violet-50 hover:text-violet-700 disabled:opacity-50"
                >
                    ↻ Refresh
                </button>
            </div>

            {/* Empty State */}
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
                /* Claims Table */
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
                                    <th className="px-5 py-4">Claim Owner</th>
                                    <th className="px-5 py-4">Purpose</th>
                                    <th className="px-5 py-4">Start Date</th>
                                    <th className="px-5 py-4">End Date</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {claims.map(claim => (
                                    <tr
                                        key={claim.id}
                                        className="transition hover:bg-violet-50/40"
                                    >
                                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-violet-700">
                                            {claim.claimNumber}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold uppercase text-violet-700 ring-2 ring-violet-200">
                                                    {claim.employeeName?.charAt(0) || "?"}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                        {claim.employeeName || "Unknown Employee"}
                                                    </p>

                                                    <p className="mt-0.5 text-xs text-violet-600">
                                                        @{claim.employeeUsername || "unknown"}
                                                    </p>
                                                </div>
                                            </div>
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
                                            <div className="flex flex-wrap gap-2">
                                                <Link
                                                    to={`/claims/${claim.id}`}
                                                    className="rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50"
                                                >
                                                    View
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() => handleApprove(claim.id)}
                                                    disabled={processingId !== null}
                                                    className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    Approve
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenReturn(claim.id)}
                                                    disabled={processingId !== null}
                                                    className="rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    Return
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenReject(claim.id)}
                                                    disabled={processingId !== null}
                                                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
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

            {/* Approve Confirmation Modal */}
            <Modal
                isOpen={modal?.type === "confirm"}
                onClose={closeModal}
                title={modal?.title}
                type="confirm"
                onConfirm={handleModalConfirm}
                confirmText="Yes, Approve"
                loading={processingId !== null}
            >
                <p className="text-sm text-slate-600 leading-relaxed">
                    {modal?.description}
                </p>

                <p className="text-xs text-slate-400 mt-3">
                    Please confirm that you want to proceed.
                </p>
            </Modal>

            {/* Return Claim Modal */}
            <Modal
                isOpen={modal?.type === "return"}
                onClose={closeModal}
                title={modal?.title}
                type="department"
                onConfirm={handleModalConfirm}
                confirmText="Confirm Return"
                loading={processingId !== null}
            >
                <p className="text-sm text-slate-600 mb-4">
                    The employee will be able to correct and resubmit this claim.
                    Please explain what needs to be corrected.
                </p>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Reason for Returning *
                </label>

                <textarea
                    value={returnComment}
                    onChange={e => setReturnComment(e.target.value)}
                    rows={4}
                    maxLength={2000}
                    placeholder="Explain what needs to be corrected..."
                    disabled={processingId !== null}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />

                <p className="mt-2 text-right text-xs text-slate-400">
                    {returnComment.length}/2000 characters
                </p>
            </Modal>

            {/* Reject Claim Modal */}
            <Modal
                isOpen={modal?.type === "reject"}
                onClose={closeModal}
                title={modal?.title}
                type="notice"
                status="error"
                onConfirm={handleModalConfirm}
                confirmText="Yes, Reject Permanently"
                loading={processingId !== null}
            >
                <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
                    <span className="text-xl text-red-600">!</span>

                    <p className="text-sm leading-relaxed text-red-700">
                        Rejection is permanent. The claim cannot be resubmitted
                        after it has been rejected.
                    </p>
                </div>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Reason for Rejection *
                </label>

                <textarea
                    value={rejectComment}
                    onChange={e => setRejectComment(e.target.value)}
                    rows={4}
                    maxLength={2000}
                    placeholder="Explain why this claim is being rejected..."
                    disabled={processingId !== null}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-100"
                />

                <p className="mt-2 text-right text-xs text-slate-400">
                    {rejectComment.length}/2000 characters
                </p>
            </Modal>

            {/* Success / Error Notification Modal */}
            <Modal
                isOpen={modal?.type === "notice"}
                onClose={closeModal}
                title={modal?.title}
                type="notice"
                status={modal?.status}
                showCancel={false}
            >
                <div className="py-2 text-center">
                    <div
                        className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${
                            modal?.status === "success"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                        }`}
                    >
                        {modal?.status === "success" ? "✓" : "!"}
                    </div>

                    <p className="text-sm leading-relaxed text-slate-600">
                        {modal?.description}
                    </p>
                </div>

                <div className="mt-5 flex justify-end">
                    <button
                        type="button"
                        onClick={closeModal}
                        className="rounded-lg bg-violet-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-violet-800"
                    >
                        Okay
                    </button>
                </div>
            </Modal>

        </div>
    );
}

export default ClaimApprovalQueue;
