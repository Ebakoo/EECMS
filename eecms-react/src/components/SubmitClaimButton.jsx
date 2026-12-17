import { useState } from "react";
import { submitClaim } from "../api/claimApi";

function SubmitClaimButton({ claimId, status, onSubmitted }) {

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const canSubmit = status === "DRAFT" || status === "RETURNED";

    const handleSubmit = async () => {

        const confirmed = window.confirm(
            "Are you sure you want to submit this claim for manager approval?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            await submitClaim(claimId);

            setSuccess("Claim submitted successfully!");

            // Update the claim status in the parent component
            if (onSubmitted) {
                onSubmitted();
            }

        } catch (err) {
            console.error("Claim submission failed:", err);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to submit claim. Please try again."
            );

        } finally {
            setSubmitting(false);
        }
    };

    if (!canSubmit) {
        return null;
    }

    return (
        <div className="space-y-2">

            <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="px-5 py-2 bg-violet-800 text-white rounded-lg
                           hover:bg-violet-700 disabled:opacity-50"
            >
                {submitting
                    ? "Submitting..."
                    : status === "RETURNED"
                        ? "Resubmit Claim"
                        : "Submit Claim"}
            </button>

            {success && (
                <p className="text-sm text-green-600">
                    {success}
                </p>
            )}

            {error && (
                <p className="text-sm text-red-600">
                    {error}
                </p>
            )}

        </div>
    );
}

export default SubmitClaimButton;