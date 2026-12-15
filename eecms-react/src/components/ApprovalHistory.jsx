
import { useEffect, useState } from "react";
import { getApprovalHistory } from "../api/approvalApi";

function ApprovalHistory({ claimId }) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getApprovalHistory(claimId);
                setHistory(data);
            } catch (err) {
                console.error("Failed to load approval history:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load approval history."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [claimId]);

    const formatAction = (action) => {
        return action?.replaceAll("_", " ") || "Unknown action";
    };

    const formatDate = (date) => {
        if (!date) return "Unknown date";

        return new Date(date).toLocaleString();
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm p-6">
                <p className="text-slate-500">
                    Loading approval history...
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">
            <div>
                <h2 className="text-lg font-semibold text-slate-800">
                    Approval History
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                    A record of actions performed on this claim.
                </p>
            </div>

            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}

            {!error && history.length === 0 && (
                <p className="text-sm text-slate-500">
                    No approval history available.
                </p>
            )}

            {!error && history.length > 0 && (
                <div className="space-y-5">
                    {history.map((item) => (
                        <div
                            key={item.id}
                            className="flex gap-4"
                        >
                            <div className="flex flex-col items-center">
                                <div className="w-3 h-3 rounded-full bg-blue-600 mt-1.5" />
                                <div className="w-px flex-1 bg-slate-200 mt-2" />
                            </div>

                            <div className="flex-1 pb-2">
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                                    <div>
                                        <p className="font-medium text-slate-800">
                                            {formatAction(item.action)}
                                        </p>

                                        <p className="text-sm text-slate-600 mt-1">
                                            By {item.actorName || "Unknown user"}
                                        </p>
                                    </div>

                                    <p className="text-xs text-slate-500">
                                        {formatDate(item.actedAt)}
                                    </p>
                                </div>

                                {item.comment && (
                                    <div className="mt-3 bg-slate-50 rounded-lg p-3">
                                        <p className="text-xs font-medium text-slate-500 mb-1">
                                            Comment
                                        </p>

                                        <p className="text-sm text-slate-700 whitespace-pre-wrap">
                                            {item.comment}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ApprovalHistory;
