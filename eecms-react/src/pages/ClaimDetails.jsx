import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getClaimById } from "../api/claimApi";
import ClaimExpenses from "../components/ClaimExpenses";
import SubmitClaimButton from "../components/SubmitClaimButton";

function ClaimDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const handleClaimSubmitted = () => {
    setClaim(previousClaim => ({
        ...previousClaim,
        status: "PENDING_MANAGER_APPROVAL"
    }));
};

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

    if (loading) {
        return <p className="text-slate-500">Loading claim details...</p>;
    }

    if (error || !claim) {
        return (
            <div className="space-y-4">
                <p className="text-red-600">{error || "Claim not found."}</p>

                <button
                    onClick={() => navigate("/claims")}
                    className="text-blue-600 hover:underline"
                >
                    Back to My Claims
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
                        Claim Details
                    </h1>

                    <p className="text-slate-500 mt-1">
                        Claim Number: {claim.claimNumber}
                    </p>
                </div>

                <button
                    onClick={() => navigate("/claims")}
                    className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                    Back to My Claims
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

            {/* Expenses placeholder */}
            <ClaimExpenses
                claimId={claim.id}
                editable={
                    claim.status === "DRAFT" ||
                    claim.status === "RETURNED"
                    }
            />
            <SubmitClaimButton
                claimId={claim.id}
                status={claim.status}
                onSubmitted={handleClaimSubmitted}
/>

        </div>
    );
}

export default ClaimDetails;