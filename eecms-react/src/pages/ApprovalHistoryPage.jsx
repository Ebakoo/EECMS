
import { useEffect, useMemo, useState } from "react";
import {
    getAllApprovalHistory,
    getClaimAudit,
    downloadClaimAuditPdf
} from "../api/approvalApi";
import { useAuth } from "../context/AuthContext";

function ApprovalHistoryPage() {
    const { user } = useAuth();

    const isManager = user?.role === "MANAGER";
    const isSuperAdmin = user?.role === "SUPERADMIN";

    const [scope, setScope] = useState("MY_HISTORY");
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [filterType, setFilterType] = useState("CLAIM_NUMBER");
    const [searchValue, setSearchValue] = useState("");
    const [appliedFilter, setAppliedFilter] = useState({
        type: "CLAIM_NUMBER",
        value: ""
    });

    const [selectedAudit, setSelectedAudit] = useState(null);
    const [auditLoading, setAuditLoading] = useState(false);
    const [auditError, setAuditError] = useState("");
    const [pdfLoading, setPdfLoading] = useState(false);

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

    const getActionStyle = (action) => {
        switch (action) {
            case "CREATED":
                return "bg-slate-100 text-slate-700";
            case "SUBMITTED":
            case "RESUBMITTED":
                return "bg-blue-50 text-blue-700";
            case "MANAGER_APPROVED":
            case "FINANCE_APPROVED":
                return "bg-emerald-50 text-emerald-700";
            case "RETURNED":
                return "bg-orange-50 text-orange-700";
            case "REJECTED":
                return "bg-red-50 text-red-700";
            default:
                return "bg-indigo-50 text-indigo-700";
        }
    };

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
            setPdfLoading(true);
            await downloadClaimAuditPdf(selectedAudit.claimId);
        } catch (err) {
            console.error("PDF download failed:", err);
            setAuditError("Unable to download the audit PDF.");
        } finally {
            setPdfLoading(false);
        }
    };

    const headingTitle = isManager
        ? scope === "MY_HISTORY"
            ? "My Approval Activities"
            : "Department Approval History"
        : user?.role === "EMPLOYEE"
            ? "My Claim History"
            : "Organization Approval History";

    return (
        <div className="max-w-7xl mx-auto space-y-7">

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
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-950 via-violet-750 to-violet-500 p-7 sm:p-8 text-white shadow-lg">
                <div className="absolute -right-10 -top-20 w-64 h-64 rounded-full border border-white/10" />
                <div className="absolute -right-2 -top-12 w-48 h-48 rounded-full border border-white/10" />

                <div className="relative z-10">
                    <span className="text-xs font-semibold tracking-widest text-indigo-200 uppercase">
                        Records and Compliance
                    </span>

                    <h1 className="text-3xl font-bold mt-3">
                        Approval History
                    </h1>

                    <p className="text-sm sm:text-base text-indigo-100/80 mt-2 max-w-2xl">
                        Track claim activities, review decisions and maintain
                        a complete record of approval operations.
                    </p>
                </div>
            </section>

            {/* Manager toggle */}
            {isManager && (
                <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                    <p className="text-sm font-semibold text-slate-700 mb-4">
                        Select History View
                    </p>

                    <div className="inline-flex flex-wrap gap-2 bg-slate-100 rounded-xl p-1">
                        <button
                            type="button"
                            onClick={() => setScope("MY_HISTORY")}
                            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition ${
                                scope === "MY_HISTORY"
                                    ? "bg-indigo-600 text-white shadow-sm"
                                    : "text-slate-600 hover:text-indigo-700"
                            }`}
                        >
                            My History
                        </button>

                        <button
                            type="button"
                            onClick={() => setScope("DEPARTMENT")}
                            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition ${
                                scope === "DEPARTMENT"
                                    ? "bg-indigo-600 text-white shadow-sm"
                                    : "text-slate-600 hover:text-indigo-700"
                            }`}
                        >
                            My Department
                        </button>
                    </div>
                </section>
            )}

            {/* Search panel */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-lg font-bold text-slate-800">
                        Search Records
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Find activities by claim number, performer or date.
                    </p>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3"
                >
                    <div className="md:col-span-3">
                        <label className="block text-xs font-semibold text-slate-500 mb-2">
                            Search By
                        </label>

                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-sm outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                        >
                            <option value="CLAIM_NUMBER">Claim Number</option>
                            <option value="PERFORMER">Performed By</option>
                            <option value="DATE">Date</option>
                        </select>
                    </div>

                    <div className="md:col-span-6">
                        <label className="block text-xs font-semibold text-slate-500 mb-2">
                            Search Value
                        </label>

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
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                        />
                    </div>

                    <div className="md:col-span-3 flex items-end gap-2">
                        <button
                            type="submit"
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl text-sm font-semibold transition"
                        >
                            Search
                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition"
                        >
                            Reset
                        </button>
                    </div>
                </form>
            </section>

            {/* Error */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
                    {error}
                </div>
            )}

            {/* History table */}
            <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            {headingTitle}
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Recorded claim activities and decisions.
                        </p>
                    </div>

                    <span className="inline-flex items-center px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold w-fit">
                        {filteredHistory.length} records
                    </span>
                </div>

                {loading ? (
                    <div className="py-16 text-center">
                        <div className="w-10 h-10 mx-auto border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-sm text-slate-500 mt-4">
                            Loading approval history...
                        </p>
                    </div>
                ) : error ? (
                    <div className="py-12 text-center text-slate-500">
                        History could not be loaded.
                    </div>
                ) : filteredHistory.length === 0 ? (
                    <div className="py-16 text-center">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mb-4">
                            ◷
                        </div>
                        <p className="font-semibold text-slate-700">
                            No records found
                        </p>
                        <p className="text-sm text-slate-400 mt-1">
                            Try changing your search criteria.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">Claim Number</th>
                                    <th className="px-5 py-4 font-semibold">Action</th>
                                    <th className="px-5 py-4 font-semibold">Performed By</th>
                                    <th className="px-5 py-4 font-semibold">Date & Time</th>
                                    <th className="px-5 py-4 font-semibold">Comment</th>
                                    <th className="px-5 py-4 font-semibold">Details</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {filteredHistory.map(record => (
                                    <tr
                                        key={record.id}
                                        className="hover:bg-indigo-50/30 transition-colors"
                                    >
                                        <td className="px-5 py-4 font-semibold text-indigo-700 whitespace-nowrap">
                                            {record.claimNumber || "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${getActionStyle(record.action)}`}>
                                                {formatAction(record.action)}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-slate-700 whitespace-nowrap">
                                            {record.actorName || "-"}
                                        </td>

                                        <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                                            {formatDate(record.actedAt)}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600 min-w-48 max-w-xs">
                                            <p className="truncate" title={record.comment || ""}>
                                                {record.comment || "-"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                type="button"
                                                onClick={() => openAudit(record.claimId)}
                                                className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold whitespace-nowrap"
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
            </section>

            {/* Audit loading */}
            {auditLoading && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-8 shadow-2xl text-center">
                        <div className="w-10 h-10 mx-auto border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-sm text-slate-600 mt-4">
                            Loading complete claim audit...
                        </p>
                    </div>
                </div>
            )}

            {/* Audit error */}
            {auditError && !selectedAudit && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-7 max-w-md w-full shadow-2xl">
                        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-xl mb-4">
                            !
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">
                            Unable to open audit
                        </h3>
                        <p className="text-sm text-red-600 mt-2">
                            {auditError}
                        </p>
                        <button
                            onClick={() => setAuditError("")}
                            className="mt-6 w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Complete audit modal */}
            {selectedAudit && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 overflow-y-auto p-3 sm:p-6">
                    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">

                        {/* Modal heading */}
                        <div className="no-print bg-gradient-to-r from-slate-950 to-indigo-900 text-white px-6 py-5 flex justify-between items-center">
                            <div>
                                <p className="text-xs text-indigo-200 uppercase tracking-widest">
                                    Audit Records
                                </p>
                                <h2 className="text-xl font-bold mt-1">
                                    Complete Claim Audit
                                </h2>
                            </div>

                            <button
                                onClick={closeAudit}
                                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white text-2xl transition"
                                aria-label="Close audit"
                            >
                                ×
                            </button>
                        </div>

                        {/* Printable report */}
                        <div className="audit-print-area p-6 sm:p-8 space-y-7">

                            <div className="border-b border-slate-200 pb-5">
                                <h1 className="text-2xl font-bold text-slate-900">
                                    Claim Audit Report
                                </h1>
                                <p className="text-sm text-slate-500 mt-2">
                                    Complete record of claim activities and decisions.
                                </p>
                            </div>

                            {/* Claim information */}
                            <section>
                                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-5">
                                    Claim Information
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                                    {[
                                        ["Claim Number", selectedAudit.claimNumber],
                                        ["Employee", selectedAudit.employeeName],
                                        ["Purpose", selectedAudit.purpose],
                                        ["Destination", selectedAudit.destination],
                                        ["Start Date", formatDateOnly(selectedAudit.startDate)],
                                        ["End Date", formatDateOnly(selectedAudit.endDate)],
                                        ["Current Status", formatAction(selectedAudit.status)]
                                    ].map(([label, value]) => (
                                        <div key={label}>
                                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                {label}
                                            </p>
                                            <p className="font-semibold text-slate-800 mt-1">
                                                {value || "-"}
                                            </p>
                                        </div>
                                    ))}

                                    {selectedAudit.showCreatedAt && (
                                        <div>
                                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                Created At
                                            </p>
                                            <p className="font-medium text-slate-800 mt-1">
                                                {formatDate(selectedAudit.createdAt)}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {selectedAudit.description && (
                                    <div className="mt-6 pt-5 border-t border-slate-100">
                                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                            Description
                                        </p>
                                        <p className="text-slate-700 mt-2 leading-relaxed whitespace-pre-wrap">
                                            {selectedAudit.description}
                                        </p>
                                    </div>
                                )}
                            </section>

                            {/* Timeline */}
                            <section className="border-t border-slate-200 pt-6">
                                <h3 className="text-lg font-bold text-slate-800 mb-6">
                                    Approval Timeline
                                </h3>

                                {selectedAudit.history?.length > 0 ? (
                                    <div className="space-y-5">
                                        {selectedAudit.history.map((event, index) => (
                                            <div key={event.id} className="flex gap-4">
                                                <div className="flex flex-col items-center">
                                                    <div className="w-9 h-9 shrink-0 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center font-bold text-sm">
                                                        {index + 1}
                                                    </div>

                                                    {index !== selectedAudit.history.length - 1 && (
                                                        <div className="w-0.5 flex-1 bg-slate-200 mt-2" />
                                                    )}
                                                </div>

                                                <div className="flex-1 pb-5">
                                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                        <span className={`inline-flex w-fit px-3 py-1.5 rounded-full text-xs font-semibold ${getActionStyle(event.action)}`}>
                                                            {formatAction(event.action)}
                                                        </span>

                                                        <span className="text-xs text-slate-400">
                                                            {formatDate(event.actedAt)}
                                                        </span>
                                                    </div>

                                                    <p className="text-sm text-slate-700 mt-3">
                                                        <span className="font-semibold">Performed by:</span>{" "}
                                                        {event.actorName || "-"}
                                                    </p>

                                                    {event.comment && (
                                                        <div className="mt-3 bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm text-slate-700 whitespace-pre-wrap">
                                                            {event.comment}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-slate-500 py-5">
                                        No approval events have been recorded.
                                    </p>
                                )}
                            </section>
                        </div>

                        {/* Modal controls */}
                        <div className="no-print border-t border-slate-200 bg-slate-50 px-6 py-5 flex flex-col sm:flex-row justify-end gap-3">
                            <button
                                type="button"
                                onClick={handlePrint}
                                className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 font-semibold text-sm transition"
                            >
                                Print Report
                            </button>

                            {isSuperAdmin && (
                                <button
                                    type="button"
                                    onClick={handleDownloadPdf}
                                    disabled={pdfLoading}
                                    className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition disabled:opacity-50"
                                >
                                    {pdfLoading ? "Preparing PDF..." : "↓ Download PDF"}
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={closeAudit}
                                className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition"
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
