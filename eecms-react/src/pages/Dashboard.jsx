
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getMyClaims } from "../api/claimApi";

function Dashboard() {
    const { user } = useAuth();

    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchClaims = async () => {
            try {
                const data = await getMyClaims();
                setClaims(data);
            } catch (err) {
                console.error("Error fetching claims:", err);
                setError("Unable to load your claims.");
            } finally {
                setLoading(false);
            }
        };

        fetchClaims();
    }, []);

    if (loading) {
        return <p className="text-slate-500">Loading dashboard...</p>;
    }

    const totalClaims = claims.length;

    const draftClaims = claims.filter(
        claim => claim.status === "DRAFT"
    ).length;

    const pendingClaims = claims.filter(
        claim =>
            claim.status === "PENDING_MANAGER_APPROVAL" ||
            claim.status === "PENDING_FINANCE_REVIEW"
    ).length;

    const returnedClaims = claims.filter(
        claim => claim.status === "RETURNED"
    ).length;

    const approvedClaims = claims.filter(
        claim => claim.status === "APPROVED"
    ).length;

    const statistics = [
        {
            title: "Total Claims",
            value: totalClaims,
            color: "border-blue-500"
        },
        {
            title: "Draft Claims",
            value: draftClaims,
            color: "border-slate-500"
        },
        {
            title: "Pending Approval",
            value: pendingClaims,
            color: "border-amber-500"
        },
        {
            title: "Returned Claims",
            value: returnedClaims,
            color: "border-red-500"
        },
        {
            title: "Approved Claims",
            value: approvedClaims,
            color: "border-green-500"
        }
    ];

    return (
        <div className="space-y-6">

            {/* Dashboard heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Dashboard
                </h1>

                <p className="text-slate-500 mt-1">
                    Welcome back, {user?.firstName}.
                    Here's an overview of your claims.
                </p>
            </div>

            {/* Error message */}
            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {statistics.map(stat => (
                    <div
                        key={stat.title}
                        className={`bg-white p-5 rounded-xl shadow-sm border-l-4 ${stat.color}`}
                    >
                        <p className="text-sm text-slate-500">
                            {stat.title}
                        </p>

                        <h2 className="text-3xl font-bold text-slate-800 mt-2">
                            {stat.value}
                        </h2>
                    </div>
                ))}
            </div>

            {/* Recent claims */}
            <div className="bg-white rounded-xl shadow-sm p-6">

                <h2 className="text-lg font-semibold text-slate-800 mb-5">
                    Recent Claims
                </h2>

                {claims.length === 0 ? (
                    <p className="text-slate-500">
                        You haven't created any claims yet.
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
                                {claims.slice(0, 5).map(claim => (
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
                                            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs">
                                                {claim.status.replaceAll("_", " ")}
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
