
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getClaimById } from "../api/claimApi";
import {
    managerApproveClaim,
    financeApproveClaim,
    returnClaim
} from "../api/approvalApi";
import { useAuth } from "../context/AuthContext";
import ClaimExpenses from "../components/ClaimExpenses";
import SubmitClaimButton from "../components/SubmitClaimButton";
import ApprovalHistory from "../components/ApprovalHistory";
import Modal from "../components/Modal";

function ClaimDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [returnComment, setReturnComment] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [modal, setModal] = useState(null);

    const role = user?.role;

    const isManager = role === "MANAGER";
    const isFinanceOfficer = role === "FINANCE_OFFICER";
    const isReviewer = isManager || isFinanceOfficer;

    const canReview =
        (isManager && claim?.status === "PENDING_MANAGER_APPROVAL") ||
        (isFinanceOfficer && claim?.status === "PENDING_FINANCE_REVIEW");

    const backPath = isManager
        ? "/manager/claims"
        : isFinanceOfficer
            ? "/finance/claims"
            : "/claims";

    useEffect(() => {
        const fetchClaim = async () => {
            try {
                const data = await getClaimById(id);
                setClaim(data);
            } catch (err) {
                console.error("Error fetching claim:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load claim details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchClaim();
    }, [id]);

    const showNotice = (title, description, status = "success") => {
        setModal({
            type: "notice",
            title,
            description,
            status
        });
    };

    const closeModal = () => {
        if (actionLoading) return;

        setModal(null);
        setReturnComment("");
    };

    const formatStatus = (status) =>
        status?.replaceAll("_", " ") || "Unknown";

    const getStatusStyle = (status) => {
        switch (status) {
            case "APPROVED":
                return "bg-emerald-50 text-emerald-700";

            case "RETURNED":
                return "bg-orange-50 text-orange-700";

            case "REJECTED":
                return "bg-red-50 text-red-700";

            case "PENDING_MANAGER_APPROVAL":
            case "PENDING_FINANCE_REVIEW":
                return "bg-amber-50 text-amber-700";

            case "DRAFT":
                return "bg-slate-100 text-slate-600";

            default:
                return "bg-slate-100 text-slate-700";
        }
    };

    const handleClaimSubmitted = () => {
        setClaim(previousClaim => ({
            ...previousClaim,
            status: "PENDING_MANAGER_APPROVAL"
        }));
    };

    // Open approval confirmation
    const openApproveModal = () => {
        setModal({
            type: "confirm",
            title: "Approve Claim",
            description: isManager
                ? "Are you sure you want to approve this claim? It will proceed to Finance Officer review."
                : "Are you sure you want to approve this claim? This will finalize its approval."
        });
    };

    // Open return modal
    const openReturnModal = () => {
        setReturnComment("");

        setModal({
            type: "return",
            title: "Return Claim"
        });
    };

    // Approve claim
    const handleApprove = async () => {
        if (!claim) return;

        setActionLoading(true);

        try {
            if (isManager) {
                await managerApproveClaim(claim.id);

                setClaim(previousClaim => ({
                    ...previousClaim,
                    status: "PENDING_FINANCE_REVIEW"
                }));

                showNotice(
                    "Claim Approved",
                    "The claim has been approved successfully and forwarded for Finance Officer review."
                );
            } else if (isFinanceOfficer) {
                await financeApproveClaim(claim.id);

                setClaim(previousClaim => ({
                    ...previousClaim,
                    status: "APPROVED"
                }));

                showNotice(
                    "Claim Approved",
                    "The claim has been successfully approved by Finance."
                );
            }
        } catch (err) {
            console.error("Approval failed:", err);

            showNotice(
                "Approval Failed",
                err.response?.data?.message ||
                "Unable to approve this claim. Please try again.",
                "error"
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Return claim
    const handleReturn = async () => {
        if (!returnComment.trim()) {
            showNotice(
                "Comment Required",
                "Please provide a reason for returning this claim.",
                "error"
            );
            return;
        }

        setActionLoading(true);

        try {
            await returnClaim(claim.id, returnComment.trim());

            setClaim(previousClaim => ({
                ...previousClaim,
                status: "RETURNED"
            }));

            setReturnComment("");

            showNotice(
                "Claim Returned",
                "The claim has been successfully returned to the employee for correction."
            );
        } catch (err) {
            console.error("Returning claim failed:", err);

            showNotice(
                "Return Failed",
                err.response?.data?.message ||
                "Unable to return this claim. Please try again.",
                "error"
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Handle modal confirmation
    const handleModalConfirm = async () => {
        if (modal?.type === "confirm") {
            await handleApprove();
        } else if (modal?.type === "return") {
            await handleReturn();
        }
    };

    if (loading) {
        return (
            <div className="min-h-[350px] flex flex-col items-center justify-center gap-4">
                <div className="w-11 h-11 border-4 border-violet-100 border-t-violet-600 rounded-full animate-spin" />

                <p className="text-sm text-slate-500">
                    Loading claim details...
                </p>
            </div>
        );
    }

    if (error || !claim) {
        return (
            <div className="bg-white border border-red-100 rounded-2xl p-8 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center text-xl mb-4">
                    !
                </div>

                <p className="text-red-600">
                    {error || "Claim not found."}
                </p>

                <button
                    onClick={() => navigate(backPath)}
                    className="mt-5 px-5 py-2.5 bg-violet-700 text-white rounded-xl font-semibold hover:bg-violet-800 transition"
                >
                    Back to Claims
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-7">

            {/* Page heading */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-950 via-violet-800 to-violet-600 p-7 sm:p-8 text-white shadow-lg">
                <div className="absolute -right-12 -top-20 w-64 h-64 rounded-full border border-white/10" />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                    <div>
                        <p className="text-xs font-semibold tracking-widest text-violet-200 uppercase">
                            {isReviewer ? "Review Workspace" : "Claims Workspace"}
                        </p>

                        <h1 className="text-3xl font-bold mt-3">
                            {isReviewer ? "Claim Review" : "Claim Details"}
                        </h1>

                        <p className="text-violet-100/80 mt-2 text-sm">
                            Claim Number: {claim.claimNumber}
                        </p>
                    </div>

                    <button
                        onClick={() => navigate(backPath)}
                        className="self-start sm:self-auto px-5 py-2.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition"
                    >
                        ← Back to Claims
                    </button>
                </div>
            </section>

            {/* General information */}
            <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            General Information
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            Basic details of this expense claim.
                        </p>
                    </div>

                    <span className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold w-fit ${getStatusStyle(claim.status)}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {formatStatus(claim.status)}
                    </span>
                </div>

                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-7">
                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            Purpose
                        </p>

                        <p className="font-semibold text-slate-800 mt-2">
                            {claim.purpose}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            Destination
                        </p>

                        <p className="font-semibold text-slate-800 mt-2">
                            {claim.destination}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            Start Date
                        </p>

                        <p className="font-medium text-slate-800 mt-2">
                            {claim.startDate}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            End Date
                        </p>

                        <p className="font-medium text-slate-800 mt-2">
                            {claim.endDate}
                        </p>
                    </div>

                    <div className="sm:col-span-2 pt-5 border-t border-slate-100">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            Description
                        </p>

                        <p className="text-slate-700 mt-2 leading-relaxed whitespace-pre-wrap">
                            {claim.description || "No description provided."}
                        </p>
                    </div>
                </div>
            </section>

            {/* Expenses */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                        Expenses and Receipts
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Review the expense items and their supporting documents.
                    </p>
                </div>

                <ClaimExpenses
                    claimId={claim.id}
                    editable={
                        !isReviewer &&
                        (
                            claim.status === "DRAFT" ||
                            claim.status === "RETURNED"
                        )
                    }
                />
            </section>

            {/* Reviewer actions */}
            {isReviewer && canReview && (
                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100">
                        <h2 className="text-lg font-bold text-slate-800">
                            Review Decision
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            Approve this claim or return it to the employee for correction.
                        </p>
                    </div>

                    <div className="p-6">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                onClick={openApproveModal}
                                disabled={actionLoading}
                                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 disabled:opacity-50 transition shadow-md shadow-emerald-100"
                            >
                                ✓ Approve Claim
                            </button>

                            <button
                                onClick={openReturnModal}
                                disabled={actionLoading}
                                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-orange-50 text-orange-700 border border-orange-200 rounded-xl font-semibold hover:bg-orange-600 hover:text-white disabled:opacity-50 transition"
                            >
                                ↩ Return to Employee
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* Employee submission */}
            {!isReviewer && (
                <SubmitClaimButton
                    claimId={claim.id}
                    status={claim.status}
                    onSubmitted={handleClaimSubmitted}
                />
            )}

            {/* No longer awaiting review */}
            {isReviewer && !canReview && (
                <div className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-5">
                    <span className="text-slate-500 text-xl">ⓘ</span>

                    <div>
                        <p className="font-semibold text-slate-700">
                            No action required
                        </p>

                        <p className="text-sm text-slate-500 mt-1">
                            This claim is not currently awaiting your review.
                        </p>
                    </div>
                </div>
            )}

            {/* Approval Confirmation Modal */}
            <Modal
                isOpen={modal?.type === "confirm"}
                onClose={closeModal}
                title={modal?.title}
                type="confirm"
                onConfirm={handleModalConfirm}
                confirmText="Yes, Approve"
                loading={actionLoading}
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
                loading={actionLoading}
            >
                <p className="text-sm text-slate-600 mb-4">
                    The employee will be able to correct and resubmit this claim.
                    Please explain what needs to be corrected.
                </p>

                <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Return Comment *
                </label>

                <textarea
                    value={returnComment}
                    onChange={(e) => setReturnComment(e.target.value)}
                    rows={4}
                    maxLength={2000}
                    placeholder="Explain what needs to be corrected..."
                    disabled={actionLoading}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />

                <p className="mt-2 text-right text-xs text-slate-400">
                    {returnComment.length}/2000 characters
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

export default ClaimDetails;
