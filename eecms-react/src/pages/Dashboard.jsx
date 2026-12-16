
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
            <p className="text-slate-500">
                Loading dashboard...
            </p>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                {error}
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
                return "bg-green-50 text-green-700";

            case "RETURNED":
            case "REJECTED":
                return "bg-red-50 text-red-700";

            case "PENDING_MANAGER_APPROVAL":
            case "PENDING_FINANCE_REVIEW":
                return "bg-amber-50 text-amber-700";

            default:
                return "bg-slate-100 text-slate-700";
        }
    };

    const statisticCards = {
        EMPLOYEE: [
            { title: "Total Claims", value: statistics.totalClaims, color: "border-blue-500" },
            { title: "Draft Claims", value: statistics.draftClaims, color: "border-slate-500" },
            {
                title: "Pending Manager Approval",
                value: statistics.pendingManagerApproval,
                color: "border-amber-500"
            },
            {
                title: "Pending Finance Review",
                value: statistics.pendingFinanceReview,
                color: "border-orange-500"
            },
            { title: "Returned Claims", value: statistics.returnedClaims, color: "border-red-500" },
            { title: "Approved Claims", value: statistics.approvedClaims, color: "border-green-500" }
        ],

        MANAGER: [
            {
                title: "Awaiting My Approval",
                value: statistics.pendingApproval,
                color: "border-amber-500"
            }
        ],

        FINANCE_OFFICER: [
            {
                title: "Awaiting Finance Review",
                value: statistics.pendingFinanceReview,
                color: "border-amber-500"
            }
        ],

        SUPERADMIN: [
            { title: "Total Users", value: statistics.totalUsers, color: "border-blue-500" },
            { title: "Active Accounts", value: statistics.activeAccounts, color: "border-green-500" },
            { title: "Deactivated Accounts", value: statistics.deactivatedAccounts, color: "border-red-500" },
            { title: "Departments", value: statistics.departments, color: "border-purple-500" },
            { title: "Employees", value: statistics.employees, color: "border-blue-500" },
            { title: "Managers", value: statistics.managers, color: "border-indigo-500" },
            { title: "Finance Officers", value: statistics.financeOfficers, color: "border-orange-500" },
            { title: "Superadmins", value: statistics.superadmins, color: "border-slate-500" },
            { title: "Total Claims", value: statistics.totalClaims, color: "border-blue-500" },
            {
                title: "Pending Manager Approval",
                value: statistics.pendingManagerApproval,
                color: "border-amber-500"
            },
            {
                title: "Pending Finance Review",
                value: statistics.pendingFinanceReview,
                color: "border-orange-500"
            },
            { title: "Approved Claims", value: statistics.approvedClaims, color: "border-green-500" }
        ]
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
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Dashboard
                </h1>

                <p className="text-slate-500 mt-1">
                    Welcome back, {user?.firstName}.
                    {" "}{descriptions[role]}
                </p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {cards.map((stat) => (
                    <div
                        key={stat.title}
                        className={`bg-white p-5 rounded-xl shadow-sm border-l-4 ${stat.color}`}
                    >
                        <p className="text-sm text-slate-500">
                            {stat.title}
                        </p>

                        <h2 className="text-3xl font-bold text-slate-800 mt-2">
                            {stat.value ?? 0}
                        </h2>
                    </div>
                ))}
            </div>

            {/* Recent claims */}
            <div className="bg-white rounded-xl shadow-sm p-6">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">

                    <h2 className="text-lg font-semibold text-slate-800">
                        {recentTitle[role]}
                    </h2>

                    <Link
                        to={claimLink[role]}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                        View All →
                    </Link>

                </div>

                {claims.length === 0 ? (
                    <p className="text-slate-500">
                        No claims to display.
                    </p>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-3">Claim Number</th>
                                    <th className="p-3">Purpose</th>
                                    <th className="p-3">Start Date</th>
                                    <th className="p-3">End Date</th>
                                    <th className="p-3">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {claims.slice(0, 5).map((claim) => (
                                    <tr
                                        key={claim.id}
                                        className="border-t hover:bg-slate-50"
                                    >
                                        <td className="p-3 font-medium">
                                            {claim.claimNumber}
                                        </td>

                                        <td className="p-3">
                                            {claim.purpose}
                                        </td>

                                        <td className="p-3">
                                            {claim.startDate}
                                        </td>

                                        <td className="p-3">
                                            {claim.endDate}
                                        </td>

                                        <td className="p-3">
                                            <span className={`px-3 py-1 rounded-full text-xs ${getStatusStyle(claim.status)}`}>
                                                {formatStatus(claim.status)}
                                            </span>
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

export default Dashboard;
