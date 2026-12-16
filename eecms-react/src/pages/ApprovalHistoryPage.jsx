
import { useEffect, useMemo, useState } from "react";
import { getAllApprovalHistory, getClaimAudit, downloadClaimAuditPdf } from "../api/approvalApi";
import { useAuth } from "../context/AuthContext";

function ApprovalHistoryPage() {

    const { user } = useAuth();

    const isManager = user?.role === "MANAGER";
    const isSuperAdmin = user?.role === "SUPERADMIN";

    const [scope, setScope] = useState("MY_HISTORY");
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search and filter
    const [filterType, setFilterType] = useState("CLAIM_NUMBER");
    const [searchValue, setSearchValue] = useState("");
    const [appliedFilter, setAppliedFilter] = useState({
        type: "CLAIM_NUMBER",
        value: ""
    });

    // Audit details
    const [selectedAudit, setSelectedAudit] = useState(null);
    const [auditLoading, setAuditLoading] = useState(false);
    const [auditError, setAuditError] = useState("");

    useEffect(() => {

        const fetchHistory = async () => {

            try {
                setLoading(true);
                setError("");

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

    const formatDateOnly = (date) => {

        if (!date) return "-";

        return new Date(date).toLocaleDateString();
    };

    // Apply the selected search filter
    const filteredHistory = useMemo(() => {

        const value = appliedFilter.value.trim().toLowerCase();

        if (!value) return history;

        return history.filter(record => {

            if (appliedFilter.type === "PERFORMER") {

                return (record.actorName || "")
                    .toLowerCase()
                    .includes(value);

            }

            if (appliedFilter.type === "CLAIM_NUMBER") {

                return (record.claimNumber || "")
                    .toLowerCase()
                    .includes(value);

            }

            if (appliedFilter.type === "DATE") {

                return record.actedAt &&
                    record.actedAt.startsWith(value);

            }

            return true;
        });

    }, [history, appliedFilter]);

    const handleSearch = (e) => {

        e.preventDefault();

        setAppliedFilter({
            type: filterType,
            value: searchValue
        });
    };

    const handleReset = () => {

        setFilterType("CLAIM_NUMBER");
        setSearchValue("");

        setAppliedFilter({
            type: "CLAIM_NUMBER",
            value: ""
        });
    };

    

    // Open complete claim audit
    const openAudit = async (claimId) => {

        try {

            setAuditLoading(true);
            setAuditError("");
            setSelectedAudit(null);

            const data = await getClaimAudit(claimId);

            setSelectedAudit(data);

        } catch (err) {

            console.error("Error loading claim audit:", err);

            setAuditError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to load claim audit."
            );

        } finally {

            setAuditLoading(false);
        }
    };

    const closeAudit = () => {

        setSelectedAudit(null);
        setAuditError("");
    };

    const handlePrint = () => {

        window.print();
    };

    const handleDownloadPdf = async () => {
    try {
        await downloadClaimAuditPdf(selectedAudit.claimId);
    } catch (err) {
        console.error("PDF download failed:", err);
        setAuditError("Unable to download the audit PDF.");
    }
};

    return (

        <div className="max-w-7xl mx-auto space-y-6">

            {/* Print styles */}
            <style>
                {`
                    @media print {

                        body * {
                            visibility: hidden !important;
                        }

                        .audit-print-area,
                        .audit-print-area * {
                            visibility: visible !important;
                        }

                        .audit-print-area {
                            position: absolute !important;
                            left: 0 !important;
                            top: 0 !important;
                            width: 100% !important;
                            background: white !important;
                            color: black !important;
                            padding: 20px !important;
                        }

                        .no-print {
                            display: none !important;
                        }

                        .audit-print-area table {
                            width: 100%;
                            border-collapse: collapse;
                        }

                        .audit-print-area th,
                        .audit-print-area td {
                            border: 1px solid #ccc;
                            padding: 8px;
                            text-align: left;
                        }

                        .audit-print-area {
                            box-shadow: none !important;
                        }
                    }
                `}
            </style>

            {/* Page heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Approval History
                </h1>

                <p className="text-sm text-slate-500 mt-1">
                    View and search records of claim creation,
                    submission, approval and return activities.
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

            {/* Search and filter */}
            <div className="bg-white rounded-xl shadow-sm p-5">

                <h2 className="text-lg font-semibold text-slate-800 mb-4">
                    Search Approval History
                </h2>

                <form
                    onSubmit={handleSearch}
                    className="flex flex-col md:flex-row gap-3"
                >

                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="CLAIM_NUMBER">
                            Claim Number
                        </option>

                        <option value="PERFORMER">
                            Performed By
                        </option>

                        <option value="DATE">
                            Date
                        </option>
                    </select>

                    <input
                        type={filterType === "DATE" ? "date" : "text"}
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        placeholder={
                            filterType === "CLAIM_NUMBER"
                                ? "Enter claim number..."
                                : filterType === "PERFORMER"
                                    ? "Enter person's name..."
                                    : "Select activity date..."
                        }
                        className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium"
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        onClick={handleReset}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded-lg text-sm font-medium"
                    >
                        Reset
                    </button>

                </form>

            </div>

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
                        {filteredHistory.length} records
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

                ) : filteredHistory.length === 0 ? (

                    <p className="text-slate-500 py-4">
                        No approval history records found.
                    </p>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="bg-slate-50 text-slate-600">

                                <tr>
                                    <th className="p-3">Claim Number</th>
                                    <th className="p-3">Action</th>
                                    <th className="p-3">Performed By</th>
                                    <th className="p-3">Date & Time</th>
                                    <th className="p-3">Comment</th>
                                    <th className="p-3">Details</th>
                                </tr>

                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {filteredHistory.map(record => (

                                    <tr
                                        key={record.id}
                                        className="hover:bg-slate-50"
                                    >

                                        <td className="p-3 font-medium text-blue-700 whitespace-nowrap">
                                            {record.claimNumber || "-"}
                                        </td>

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

                                        <td className="p-3">

                                            <button
                                                type="button"
                                                onClick={() => openAudit(record.claimId)}
                                                className="text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap"
                                            >
                                                View Audit →
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* Audit loading */}
            {auditLoading && (

                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">

                    <div className="bg-white rounded-xl p-6 shadow-lg">
                        Loading complete claim audit...
                    </div>

                </div>

            )}

            {/* Audit error */}
            {auditError && (

                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                    <div className="bg-white rounded-xl p-6 max-w-md w-full">

                        <p className="text-red-600 mb-4">
                            {auditError}
                        </p>

                        <button
                            onClick={() => setAuditError("")}
                            className="bg-slate-800 text-white px-4 py-2 rounded-lg"
                        >
                            Close
                        </button>

                    </div>

                </div>

            )}

            {/* Complete audit report */}
            {selectedAudit && (

                <div className="fixed inset-0 bg-black/50 z-50 overflow-y-auto p-4 md:p-8">

                    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-xl">

                        {/* Modal controls */}
                        <div className="no-print flex justify-between items-center p-5 border-b">

                            <h2 className="text-xl font-bold text-slate-800">
                                Complete Claim Audit
                            </h2>

                            <button
                                onClick={closeAudit}
                                className="text-slate-500 hover:text-red-600 text-2xl"
                                aria-label="Close audit"
                            >
                                ×
                            </button>

                        </div>

                        {/* Printable report */}
                        <div className="audit-print-area p-6 space-y-6">

                            <div className="border-b pb-4">

                                <h1 className="text-2xl font-bold text-slate-800">
                                    Claim Audit Report
                                </h1>

                                <p className="text-sm text-slate-500 mt-1">
                                    Complete record of claim activities
                                </p>

                            </div>

                            {/* Claim information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Claim Number
                                    </p>

                                    <p className="font-semibold text-slate-800">
                                        {selectedAudit.claimNumber}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Employee
                                    </p>

                                    <p className="font-semibold text-slate-800">
                                        {selectedAudit.employeeName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Purpose
                                    </p>

                                    <p className="font-medium text-slate-800">
                                        {selectedAudit.purpose}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Destination
                                    </p>

                                    <p className="font-medium text-slate-800">
                                        {selectedAudit.destination}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Start Date
                                    </p>

                                    <p className="font-medium text-slate-800">
                                        {formatDateOnly(selectedAudit.startDate)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        End Date
                                    </p>

                                    <p className="font-medium text-slate-800">
                                        {formatDateOnly(selectedAudit.endDate)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Current Status
                                    </p>

                                    <p className="font-semibold text-blue-700">
                                        {formatAction(selectedAudit.status)}
                                    </p>
                                </div>

                                {selectedAudit.showCreatedAt && (
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Created At
                                    </p>

                                    <p className="font-medium text-slate-800">
                                        {formatDate(selectedAudit.createdAt)}
                                    </p>
                                </div>
                                )}

                            </div>

                            {selectedAudit.description && (

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Description
                                    </p>

                                    <p className="text-slate-700 mt-1">
                                        {selectedAudit.description}
                                    </p>
                                </div>

                            )}

                            {/* Timeline */}
                            <div className="border-t pt-5">

                                <h3 className="text-lg font-bold text-slate-800 mb-5">
                                    Approval Timeline
                                </h3>

                                {selectedAudit.history?.length > 0 ? (

                                    <div className="space-y-5">

                                        {selectedAudit.history.map((event, index) => (

                                            <div
                                                key={event.id}
                                                className="flex gap-4"
                                            >

                                                <div className="flex flex-col items-center">

                                                    <div className="w-3 h-3 rounded-full bg-blue-600 mt-1" />

                                                    {index !== selectedAudit.history.length - 1 && (
                                                        <div className="w-0.5 flex-1 bg-slate-200 mt-2" />
                                                    )}

                                                </div>

                                                <div className="pb-3 flex-1">

                                                    <p className="font-semibold text-slate-800">
                                                        {formatAction(event.action)}
                                                    </p>

                                                    <p className="text-sm text-slate-600 mt-1">
                                                        Performed by: {event.actorName || "-"}
                                                    </p>

                                                    <p className="text-xs text-slate-500 mt-1">
                                                        {formatDate(event.actedAt)}
                                                    </p>

                                                    {event.comment && (

                                                        <div className="mt-2 bg-slate-50 rounded-lg p-3 text-sm text-slate-700">
                                                            {event.comment}
                                                        </div>

                                                    )}

                                                </div>

                                            </div>

                                        ))}

                                    </div>

                                ) : (

                                    <p className="text-slate-500">
                                        No approval events have been recorded.
                                    </p>

                                )}

                            </div>

                        </div>

                        {/* Bottom controls */}
                        <div className="no-print border-t p-5 flex justify-end gap-3">

                            {isSuperAdmin && (

                                <button
                                    type="button"
                                    onClick={handleDownloadPdf}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium"
                                >
                                    Download PDF
                                </button>

                            )}

                            <button
                                type="button"
                                onClick={closeAudit}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded-lg font-medium"
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default ApprovalHistoryPage;
