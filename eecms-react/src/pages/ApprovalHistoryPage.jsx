
import { useEffect, useState } from "react";
import { getAllApprovalHistory } from "../api/approvalApi";
import { useAuth } from "../context/AuthContext";

function ApprovalHistoryPage() {
    const { user } = useAuth();

    const isManager = user?.role === "MANAGER";

    const [scope, setScope] = useState("MY_HISTORY");
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setLoading(true);
                setError("");

                // Only managers need to select a scope.
                const selectedScope = isManager ? scope : undefined;

                const data = await getAllApprovalHistory(selectedScope);

                setHistory(data);
            } catch (err) {
                console.error("Error loading approval history:", err);

                setError(
                    typeof err.response?.data === "string"
                        ? err.response.data
                        : err.response?.data?.message ||
                          "Unable to load approval history."
                );

                setHistory([]);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [scope, isManager]);

    const formatAction = (action) => {
        if (!action) return "-";

        return action
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, letter => letter.toUpperCase());
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString();
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">

            {/* Page heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Approval History
                </h1>

                <p className="text-sm text-slate-500 mt-1">
                    View records of claim creation, submission,
                    approval and return activities.
                </p>
            </div>

            {/* Manager toggle */}
            {isManager && (
                <div className="bg-white rounded-xl shadow-sm p-4">

                    <p className="text-sm font-medium text-slate-700 mb-3">
                        Select History View
                    </p>

                    <div className="flex flex-wrap gap-3">

                        <button
                            type="button"
                            onClick={() => setScope("MY_HISTORY")}
                            className={`px-4 py-2 rounded-lg text-sm font-medium ${
                                scope === "MY_HISTORY"
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                        >
                            My History
                        </button>

                        <button
                            type="button"
                            onClick={() => setScope("DEPARTMENT")}
                            className={`px-4 py-2 rounded-lg text-sm font-medium ${
                                scope === "DEPARTMENT"
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                        >
                            My Department
                        </button>

                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg">
                    {error}
                </div>
            )}

            {/* History table */}
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">

                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-slate-800">
                        {isManager
                            ? scope === "MY_HISTORY"
                                ? "My Approval Activities"
                                : "Department Approval History"
                            : user?.role === "EMPLOYEE"
                                ? "My Claim History"
                                : "Organization Approval History"}
                    </h2>

                    <span className="text-sm text-slate-500">
                        {history.length} records
                    </span>
                </div>

                {loading ? (
                    <p className="text-slate-500 py-4">
                        Loading approval history...
                    </p>
                ) : error ? (
                    <p className="text-slate-500 py-4">
                        History could not be loaded.
                    </p>
                ) : history.length === 0 ? (
                    <p className="text-slate-500 py-4">
                        No approval history records found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-3">Action</th>
                                    <th className="p-3">Performed By</th>
                                    <th className="p-3">Date & Time</th>
                                    <th className="p-3">Comment</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {history.map(record => (
                                    <tr key={record.id}>

                                        <td className="p-3">
                                            <span className="font-medium text-slate-800">
                                                {formatAction(record.action)}
                                            </span>
                                        </td>

                                        <td className="p-3 text-slate-700">
                                            {record.actorName || "-"}
                                        </td>

                                        <td className="p-3 text-slate-600 whitespace-nowrap">
                                            {formatDate(record.actedAt)}
                                        </td>

                                        <td className="p-3 text-slate-600 min-w-48">
                                            {record.comment || "-"}
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}

export default ApprovalHistoryPage;
