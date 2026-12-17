
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboard } from "../api/dashboardApi";

function Dashboard() {
    const { user } = useAuth();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const data = await getDashboard();
                setDashboard(data);
            } catch (err) {
                console.error("Error fetching dashboard:", err);
                setError("Unable to load dashboard.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
                <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                <p className="text-sm font-medium text-slate-500">
                    Loading your dashboard...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white border border-red-100 rounded-2xl p-8 text-center shadow-sm">
                <div className="w-14 h-14 mx-auto rounded-full bg-red-50 text-red-500 flex items-center justify-center text-2xl mb-4">
                    !
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                    Something went wrong
                </h2>
                <p className="text-red-600 mt-2">{error}</p>
            </div>
        );
    }

    if (!dashboard) return null;

    const { role, statistics, claims } = dashboard;

    const formatStatus = (status) =>
        status.replaceAll("_", " ");

    const getStatusStyle = (status) => {
        switch (status) {
            case "APPROVED":
                return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";

            case "RETURNED":
                return "bg-orange-50 text-orange-700 ring-orange-600/20";

            case "REJECTED":
                return "bg-red-50 text-red-700 ring-red-600/20";

            case "PENDING_MANAGER_APPROVAL":
            case "PENDING_FINANCE_REVIEW":
                return "bg-amber-50 text-amber-700 ring-amber-600/20";

            case "DRAFT":
                return "bg-slate-100 text-slate-600 ring-slate-500/20";

            default:
                return "bg-slate-100 text-slate-700 ring-slate-500/20";
        }
    };

    const statisticCards = {
        EMPLOYEE: [
            { title: "Total Claims", value: statistics.totalClaims, icon: "▤", color: "indigo" },
            { title: "Draft Claims", value: statistics.draftClaims, icon: "✎", color: "slate" },
            { title: "Pending Manager Approval", value: statistics.pendingManagerApproval, icon: "◷", color: "amber" },
            { title: "Pending Finance Review", value: statistics.pendingFinanceReview, icon: "◈", color: "orange" },
            { title: "Returned Claims", value: statistics.returnedClaims, icon: "↩", color: "red" },
            { title: "Approved Claims", value: statistics.approvedClaims, icon: "✓", color: "emerald" }
        ],

        MANAGER: [
            { title: "Awaiting My Approval", value: statistics.pendingApproval, icon: "◷", color: "amber" }
        ],

        FINANCE_OFFICER: [
            { title: "Awaiting Finance Review", value: statistics.pendingFinanceReview, icon: "◈", color: "amber" }
        ],

        SUPERADMIN: [
            { title: "Total Users", value: statistics.totalUsers, icon: "♙", color: "indigo" },
            { title: "Active Accounts", value: statistics.activeAccounts, icon: "✓", color: "emerald" },
            { title: "Deactivated Accounts", value: statistics.deactivatedAccounts, icon: "⊗", color: "red" },
            { title: "Departments", value: statistics.departments, icon: "▦", color: "purple" },
            { title: "Employees", value: statistics.employees, icon: "♙", color: "blue" },
            { title: "Managers", value: statistics.managers, icon: "♧", color: "indigo" },
            { title: "Finance Officers", value: statistics.financeOfficers, icon: "◈", color: "orange" },
            { title: "Superadmins", value: statistics.superadmins, icon: "★", color: "slate" },
            { title: "Total Claims", value: statistics.totalClaims, icon: "▤", color: "indigo" },
            { title: "Pending Manager Approval", value: statistics.pendingManagerApproval, icon: "◷", color: "amber" },
            { title: "Pending Finance Review", value: statistics.pendingFinanceReview, icon: "◈", color: "orange" },
            { title: "Approved Claims", value: statistics.approvedClaims, icon: "✓", color: "emerald" }
        ]
    };

    const colorStyles = {
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
        slate: "bg-slate-100 text-slate-600 border-slate-200",
        amber: "bg-amber-50 text-amber-600 border-amber-100",
        orange: "bg-orange-50 text-orange-600 border-orange-100",
        red: "bg-red-50 text-red-600 border-red-100",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
        purple: "bg-purple-50 text-purple-600 border-purple-100",
        blue: "bg-blue-50 text-blue-600 border-blue-100"
    };

    const titles = {
        EMPLOYEE: "My Claims Overview",
        MANAGER: "Manager Overview",
        FINANCE_OFFICER: "Finance Overview",
        SUPERADMIN: "System Overview"
    };

    const descriptions = {
        EMPLOYEE: "Track your expense claims and their progress.",
        MANAGER: "Review claims submitted by employees in your department.",
        FINANCE_OFFICER: "Review claims awaiting finance approval.",
        SUPERADMIN: "Monitor users, departments and claim activity."
    };

    const recentTitle = {
        EMPLOYEE: "My Recent Claims",
        MANAGER: "Claims Awaiting My Approval",
        FINANCE_OFFICER: "Claims Awaiting Finance Review",
        SUPERADMIN: "Recently Created Claims"
    };

    const claimLink = {
        EMPLOYEE: "/claims",
        MANAGER: "/manager/claims",
        FINANCE_OFFICER: "/finance/claims",
        SUPERADMIN: "/admin/users"
    };

    const cards = statisticCards[role] || [];

    return (
        <div className="space-y-8">

            {/* Welcome banner */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-950 via-violet-750 to-violet-500 p-7 sm:p-9 text-white shadow-lg shadow-indigo-950/10">

                <div className="absolute -right-16 -top-24 w-72 h-72 rounded-full border border-white/10" />
                <div className="absolute -right-5 -top-12 w-52 h-52 rounded-full border border-white/10" />
                <div className="absolute -bottom-28 right-1/3 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl" />

                <div className="relative z-10 max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3 py-1.5 text-xs text-indigo-100 mb-5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        {role?.replaceAll("_", " ")} WORKSPACE
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        {titles[role] || "Dashboard"}
                    </h1>

                    <p className="mt-3 text-indigo-100/80 text-sm sm:text-base leading-relaxed">
                        Hello, {user?.firstName}! {descriptions[role]}
                    </p>
                </div>

                <div className="absolute right-10 text-orange-300 bottom-8 hidden xl:block opacity-10">
                    <svg className="w-36 h-36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.7">
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <path d="M7 8h10M7 12h10M7 16h6" />
                    </svg>
                </div>
            </section>

            {/* Statistics heading */}
            <div>
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Key Statistics
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            A summary of your current activity.
                        </p>
                    </div>
                </div>

                {/* Statistics cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {cards.map((stat) => (
                        <div
                            key={stat.title}
                            className="group bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        {stat.title}
                                    </p>

                                    <h2 className="text-3xl font-bold text-slate-900 mt-3 tabular-nums">
                                        {stat.value ?? 0}
                                    </h2>
                                </div>

                                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center text-xl font-bold ${colorStyles[stat.color]}`}>
                                    {stat.icon}
                                </div>
                            </div>

                            <div className="mt-5 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className={`h-full w-1/3 rounded-full transition-all group-hover:w-2/3 ${
                                    stat.color === "indigo" ? "bg-indigo-500" :
                                    stat.color === "emerald" ? "bg-emerald-500" :
                                    stat.color === "amber" ? "bg-amber-500" :
                                    stat.color === "orange" ? "bg-orange-500" :
                                    stat.color === "red" ? "bg-red-500" :
                                    stat.color === "purple" ? "bg-purple-500" :
                                    stat.color === "blue" ? "bg-blue-500" :
                                    "bg-slate-500"
                                }`} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent claims */}
            <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5 border-b border-slate-100">

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            {recentTitle[role]}
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Your latest claim activity.
                        </p>
                    </div>

                    <Link
                        to={claimLink[role]}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white text-sm font-semibold transition-all duration-200"
                    >
                        View All
                        <span>→</span>
                    </Link>
                </div>

                {claims.length === 0 ? (
                    <div className="py-16 px-6 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mx-auto mb-4">
                            ▤
                        </div>
                        <h3 className="font-semibold text-slate-700">
                            No claims yet
                        </h3>
                        <p className="text-sm text-slate-400 mt-1">
                            There are currently no claims to display.
                        </p>

                        {role === "EMPLOYEE" && (
                            <Link
                                to="/claims/create"
                                className="inline-flex mt-5 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
                            >
                                Create a Claim
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left whitespace-nowrap">

                            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Claim Number</th>
                                    <th className="px-6 py-4 font-semibold">Purpose</th>
                                    <th className="px-6 py-4 font-semibold">Start Date</th>
                                    <th className="px-6 py-4 font-semibold">End Date</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {claims.slice(0, 5).map((claim) => (
                                    <tr
                                        key={claim.id}
                                        className="hover:bg-indigo-50/40 transition-colors"
                                    >
                                        <td className="px-6 py-4 font-semibold text-indigo-700">
                                            {claim.claimNumber}
                                        </td>

                                        <td className="px-6 py-4 text-slate-700 max-w-xs truncate">
                                            {claim.purpose}
                                        </td>

                                        <td className="px-6 py-4 text-slate-500">
                                            {claim.startDate}
                                        </td>

                                        <td className="px-6 py-4 text-slate-500">
                                            {claim.endDate}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ring-1 ring-inset ${getStatusStyle(claim.status)}`}>
                                                <span className="w-1.5 h-1.5 rounded-full bg-current mr-2" />
                                                {formatStatus(claim.status)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

                {claims.length > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                        <p className="text-xs text-slate-400">
                            Showing {Math.min(claims.length, 5)} of {claims.length} claims.
                        </p>
                    </div>
                )}
            </section>

        </div>
    );
}

export default Dashboard;
