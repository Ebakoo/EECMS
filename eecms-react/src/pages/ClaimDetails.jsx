import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getClaimById } from "../api/claimApi";
import { managerApproveClaim, financeApproveClaim, returnClaim } from "../api/approvalApi";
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

    const formatStatus = (status) => {
        return status?.replaceAll("_", " ") || "Unknown";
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
            await returnClaim(claim.id, returnComment);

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
        return <p className="text-slate-500">Loading claim details...</p>;
    }

    if (error || !claim) {
        return (
            <div className="space-y-4">
                <p className="text-red-600">
                    {error || "Claim not found."}
                </p>

                <button
                    onClick={() => navigate(backPath)}
                    className="text-blue-600 hover:underline"
                >
                    Back
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            {/* Page heading */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        {isReviewer ? "Claim Review" : "Claim Details"}
                    </h1>

                    <p className="text-slate-500 mt-1">
                        Claim Number: {claim.claimNumber}
                    </p>
                </div>

                <button
                    onClick={() => navigate(backPath)}
                    className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                    Back
                </button>
            </div>

            {/* Claim information */}
            <div className="bg-white rounded-xl shadow-sm p-6">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                    <h2 className="text-lg font-semibold text-slate-800">
                        General Information
                    </h2>

                    <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium w-fit">
                        {formatStatus(claim.status)}
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                    <div>
                        <p className="text-sm text-slate-500">Purpose</p>
                        <p className="font-medium text-slate-800 mt-1">
                            {claim.purpose}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Destination</p>
                        <p className="font-medium text-slate-800 mt-1">
                            {claim.destination}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Start Date</p>
                        <p className="font-medium text-slate-800 mt-1">
                            {claim.startDate}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">End Date</p>
                        <p className="font-medium text-slate-800 mt-1">
                            {claim.endDate}
                        </p>
                    </div>

                    <div className="sm:col-span-2">
                        <p className="text-sm text-slate-500">Description</p>
                        <p className="font-medium text-slate-800 mt-1 whitespace-pre-wrap">
                            {claim.description || "No description provided."}
                        </p>
                    </div>

                </div>
            </div>

            {/* Expenses and receipts */}
            <div>
                <h2 className="text-lg font-semibold text-slate-800 mb-3">
                    Expenses and Receipts
                </h2>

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
                <ApprovalHistory claimId={claim.id} />
            </div>

            {/* Reviewer actions */}
            {isReviewer && canReview && (
                <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Review Decision
                    </h2>

                    <p className="text-sm text-slate-600">
                        Review the claim information, expenses, and receipts
                        before making your decision.
                    </p>

                    {actionError && (
                        <p className="text-sm text-red-600">
                            {actionError}
                        </p>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Return Comment
                        </label>

                        <textarea
                            value={returnComment}
                            onChange={(e) => setReturnComment(e.target.value)}
                            rows={3}
                            placeholder="Explain why this claim needs correction..."
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={handleApprove}
                            disabled={actionLoading}
                            className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                            {actionLoading ? "Processing..." : "Approve Claim"}
                        </button>

                        <button
                            onClick={handleReturn}
                            disabled={actionLoading}
                            className="px-5 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50"
                        >
                            {actionLoading ? "Processing..." : "Return to Employee"}
                        </button>
                    </div>
                </div>
            )}

            {/* Employee submission */}
            {!isReviewer && (
                <SubmitClaimButton
                    claimId={claim.id}
                    status={claim.status}
                    onSubmitted={handleClaimSubmitted}
                />
            )}

            {/* Claim is no longer awaiting this reviewer's decision */}
            {isReviewer && !canReview && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-sm text-slate-600">
                        This claim is not currently awaiting your review.
                    </p>
                </div>
            )}

        </div>
    );
}

export default ClaimDetails;
