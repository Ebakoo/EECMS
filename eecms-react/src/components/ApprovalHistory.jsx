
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

    const formatAction = (action) =>
        action?.replaceAll("_", " ") || "Unknown action";

    const formatDate = (date) =>
        date ? new Date(date).toLocaleString() : "Unknown date";

    const getActionStyle = (action) => {
        if (action?.includes("APPROVED")) {
            return "bg-green-50 text-green-700 ring-green-200";
        }
        if (action === "RETURNED") {
            return "bg-orange-50 text-orange-700 ring-orange-200";
        }
        if (action === "REJECTED") {
            return "bg-red-50 text-red-700 ring-red-200";
        }
        if (action === "SUBMITTED") {
            return "bg-blue-50 text-blue-700 ring-blue-200";
        }
        return "bg-violet-50 text-violet-700 ring-violet-200";
    };

    if (loading) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
                    <p className="text-sm text-slate-500">
                        Loading approval history...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">

            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-xl">
                    🕘
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        Approval History
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        A record of actions performed on this claim.
                    </p>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {!error && history.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                    <div className="mb-3 text-3xl">📭</div>
                    <p className="font-medium text-slate-700">
                        No approval history yet
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Actions will appear here as this claim moves through the approval process.
                    </p>
                </div>
            )}

            {!error && history.length > 0 && (
                <div className="space-y-0">
                    {history.map((item, index) => (
                        <div key={item.id} className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <div className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-4 border-violet-50 bg-violet-600 text-xs text-white">
                                    {index + 1}
                                </div>
                                {index !== history.length - 1 && (
                                    <div className="my-1 w-px flex-1 bg-slate-200" />
                                )}
                            </div>

                            <div className={`mb-5 min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50/70 p-4 ${index === history.length - 1 ? "mb-0" : ""}`}>
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getActionStyle(item.action)}`}>
                                            {formatAction(item.action)}
                                        </span>

                                        <p className="mt-2 text-sm font-semibold text-slate-800">
                                            {item.actorName || "Unknown user"}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Performed by
                                        </p>
                                    </div>

                                    <p className="text-xs text-slate-500 sm:text-right">
                                        {formatDate(item.actedAt)}
                                    </p>
                                </div>

                                {item.comment && (
                                    <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Comment
                                        </p>
                                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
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
