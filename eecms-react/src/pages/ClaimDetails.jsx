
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

function ClaimDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [returnComment, setReturnComment] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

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

    const handleApprove = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to approve this claim?"
        );

        if (!confirmed) return;

        setActionLoading(true);
        setActionError("");

        try {
            if (isManager) {
                await managerApproveClaim(claim.id);

                setClaim(previousClaim => ({
                    ...previousClaim,
                    status: "PENDING_FINANCE_REVIEW"
                }));
            } else if (isFinanceOfficer) {
                await financeApproveClaim(claim.id);

                setClaim(previousClaim => ({
                    ...previousClaim,
                    status: "APPROVED"
                }));
            }
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                "Unable to approve this claim."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleReturn = async () => {
        if (!returnComment.trim()) {
            setActionError("Please provide a reason for returning this claim.");
            return;
        }

        setActionLoading(true);
        setActionError("");

        try {
            await returnClaim(claim.id, returnComment.trim());

            setClaim(previousClaim => ({
                ...previousClaim,
                status: "RETURNED"
            }));

            setReturnComment("");
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                "Unable to return this claim."
            );
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[350px] flex flex-col items-center justify-center gap-4">
                <div className="w-11 h-11 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                <p className="text-sm text-slate-500">Loading claim details...</p>
            </div>
        );
    }

    if (error || !claim) {
        return (
            <div className="bg-white border border-red-100 rounded-2xl p-8 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center text-xl mb-4">
                    !
                </div>
                <p className="text-red-600">{error || "Claim not found."}</p>
                <button
                    onClick={() => navigate(backPath)}
                    className="mt-5 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition"
                >
                    Back to Claims
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-7">

            {/* Page heading */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-950 via-violet-750 to-violet-500 p-7 sm:p-8 text-white shadow-lg">
                <div className="absolute -right-12 -top-20 w-64 h-64 rounded-full border border-white/10" />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                    <div>
                        <p className="text-xs font-semibold tracking-widest text-indigo-200 uppercase">
                            {isReviewer ? "Review Workspace" : "Claims Workspace"}
                        </p>

                        <h1 className="text-3xl font-bold mt-3">
                            {isReviewer ? "Claim Review" : "Claim Details"}
                        </h1>

                        <p className="text-indigo-100/80 mt-2 text-sm">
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

                    <div className="p-6 space-y-5">
                        {actionError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
                                {actionError}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Return Comment
                            </label>

                            <textarea
                                value={returnComment}
                                onChange={(e) => setReturnComment(e.target.value)}
                                rows={4}
                                maxLength={2000}
                                placeholder="Explain what needs to be corrected..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 outline-none resize-y focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                            />

                            <p className="text-xs text-slate-400 text-right mt-1">
                                {returnComment.length}/2000 characters
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                            <button
                                onClick={handleApprove}
                                disabled={actionLoading}
                                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 disabled:opacity-50 transition shadow-md shadow-emerald-100"
                            >
                                ✓ {actionLoading ? "Processing..." : "Approve Claim"}
                            </button>

                            <button
                                onClick={handleReturn}
                                disabled={actionLoading}
                                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-orange-50 text-orange-700 border border-orange-200 rounded-xl font-semibold hover:bg-orange-600 hover:text-white disabled:opacity-50 transition"
                            >
                                ↩ {actionLoading ? "Processing..." : "Return to Employee"}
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

        </div>
    );
}

export default ClaimDetails;
