
import { useState } from "react";
import { submitClaim } from "../api/claimApi";
import Modal from "../components/Modal";

function SubmitClaimButton({ claimId, status, onSubmitted }) {

    const [submitting, setSubmitting] = useState(false);
    const [modal, setModal] = useState(null);

    const canSubmit = status === "DRAFT" || status === "RETURNED";

    const handleSubmit = async () => {
        if (submitting) return;

        try {
            setSubmitting(true);

            await submitClaim(claimId);

            setModal({
                type: "notice",
                status: "success",
                title: "Claim Submitted",
                description: "Claim submitted successfully for manager approval!"
            });

            // Update claim status in parent component
            if (onSubmitted) {
                onSubmitted();
            }

        } catch (err) {
            console.error("Claim submission failed:", err);

            setModal({
                type: "notice",
                status: "error",
                title: "Submission Failed",
                description:
                    typeof err.response?.data === "string"
                        ? err.response.data
                        : err.response?.data?.message ||
                          "Unable to submit claim. Please try again."
            });

        } finally {
            setSubmitting(false);
        }
    };

    const closeModal = () => {
        if (submitting) return;
        setModal(null);
    };

    if (!canSubmit) {
        return null;
    }

    return (
        <div>
            {/* Submit Button */}
            <button
                type="button"
                onClick={() => setModal({
                    type: "confirm",
                    title: status === "RETURNED"
                        ? "Resubmit Claim"
                        : "Submit Claim"
                })}
                disabled={submitting}
                className="px-5 py-2.5 bg-violet-800 text-white
                    rounded-lg font-semibold text-sm
                    hover:bg-violet-700 transition
                    disabled:opacity-50"
            >
                {submitting
                    ? "Submitting..."
                    : status === "RETURNED"
                        ? "Resubmit Claim"
                        : "Submit Claim"}
            </button>

            {/* Confirmation Modal */}
            <Modal
                isOpen={modal?.type === "confirm"}
                onClose={closeModal}
                title={modal?.title}
                type="confirm"
                onConfirm={handleSubmit}
                confirmText="Yes, Submit"
                loading={submitting}
            >
                <p className="text-sm text-slate-600 leading-relaxed">
                    Are you sure you want to submit this claim for manager approval?
                </p>

                <p className="text-xs text-slate-400 mt-3">
                    Once submitted, the claim will enter the manager approval process.
                </p>
            </Modal>

            {/* Success / Error Notification */}
            <Modal
                isOpen={modal?.type === "notice"}
                onClose={closeModal}
                title={modal?.title}
                type="notice"
                status={modal?.status}
                showCancel={false}
            >
                <div className="text-center py-2">
                    <div className={`w-14 h-14 rounded-full
                        mx-auto mb-4 flex items-center justify-center
                        text-2xl font-bold
                        ${modal?.status === "success"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}>
                        {modal?.status === "success" ? "✓" : "!"}
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                        {modal?.description}
                    </p>
                </div>

                <div className="flex justify-end mt-5">
                    <button
                        type="button"
                        onClick={closeModal}
                        className="px-6 py-2.5 rounded-lg
                            bg-violet-700 text-white text-sm
                            font-semibold hover:bg-violet-800"
                    >
                        Okay
                    </button>
                </div>
            </Modal>
        </div>
    );
}

export default SubmitClaimButton;
