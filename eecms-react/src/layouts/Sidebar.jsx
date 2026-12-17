
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
    const { user } = useAuth();

    const role = user?.role;

    const navigation = [
        {
            label: "MAIN MENU",
            links: [
                ...(role === "EMPLOYEE" || role === "MANAGER" ||
                    role === "FINANCE_OFFICER" || role === "SUPERADMIN"
                    ? [{ name: "Dashboard", path: "/", icon: "▦", end: true }]
                    : [])
            ]
        },
        {
            label: "EXPENSE MANAGEMENT",
            links: [
                ...(role === "EMPLOYEE"
                    ? [
                        { name: "My Claims", path: "/claims", icon: "▤" },
                        { name: "Create Claim", path: "/claims/create", icon: "+" }
                    ]
                    : []),

                ...(role === "MANAGER"
                    ? [
                        { name: "Pending Claims", path: "/manager/claims", icon: "▤" }
                    ]
                    : []),

                ...(role === "FINANCE_OFFICER"
                    ? [
                        { name: "Finance Review", path: "/finance/claims", icon: "▤" },
                        { name: "Manage Categories", path: "/finance/categories", icon: "◈" }
                    ]
                    : []),

                ...(role === "SUPERADMIN"
                    ? [
                        { name: "Users Management", path: "/admin/users", icon: "♙" },
                        { name: "Manage Categories", path: "/finance/categories", icon: "◈" }
                    ]
                    : [])
            ]
        },
        {
            label: "ACTIVITY",
            links: [
                { name: "Approval History", path: "/approval-history", icon: "◷" }
            ]
        },
        {
            label: "ACCOUNT",
            links: [
                { name: "Change Password", path: "/change-password", icon: "⚿" }
            ]
        }
    ];

    const roleName = {
        EMPLOYEE: "Employee",
        MANAGER: "Manager",
        FINANCE_OFFICER: "Finance Officer",
        SUPERADMIN: "Super Administrator"
    };

    return (
        <aside className="fixed left-0 top-0 z-50
            h-screen w-64
            flex flex-col bg-violet-950 text-white
            shadow-xl overflow-hidden">

            {/* Company Branding */}
            <div className="px-6 py-6 border-b border-white/10 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white
                        flex items-center justify-center
                        text-violet-950 font-black text-xl shadow-sm">
                        C
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-wide">
                            CBE
                        </h1>
                        <p className="text-[10px] text-violet-200
                            uppercase tracking-[2px]">
                            Expense Management
                        </p>
                    </div>
                </div>
            </div>

            {/* Scrollable Navigation */}
            <nav className="flex-1 min-h-0 overflow-y-auto
                overflow-x-hidden px-4 py-5
                scrollbar-hide">

                {navigation.map((section) => {
                    if (section.links.length === 0) return null;

                    return (
                        <div key={section.label} className="mb-6">
                            <p className="px-3 mb-3 text-[10px]
                                font-bold tracking-[1.5px]
                                text-violet-300/70">
                                {section.label}
                            </p>

                            <div className="space-y-1">
                                {section.links.map((link) => (
                                    <NavLink
                                        key={link.path}
                                        to={link.path}
                                        end={link.end}
                                        className={({ isActive }) => `
                                            flex items-center gap-3
                                            px-3 py-3 rounded-xl
                                            text-sm font-medium
                                            transition-all duration-200
                                            ${isActive
                                                ? "bg-white text-violet-950 shadow-md font-bold"
                                                : "text-violet-100 hover:bg-white/10 hover:text-white"
                                            }
                                        `}
                                    >
                                        <span className="w-6 text-center text-lg">
                                            {link.icon}
                                        </span>

                                        <span>{link.name}</span>
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </nav>

            {/* User Information - Always Visible */}
            <div className="px-4 py-4 border-t border-white/10 shrink-0">
                <div className="flex items-center gap-3
                    rounded-xl bg-white/10 p-3">

                    <div className="w-10 h-10 rounded-full
                        bg-violet-300 text-violet-950
                        flex items-center justify-center
                        font-bold text-sm shrink-0">
                        {user?.firstName?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                            {user?.firstName || user?.username || "User"}
                        </p>

                        <p className="text-xs text-violet-200 truncate">
                            {roleName[role] || role}
                        </p>
                    </div>
                </div>

                <p className="text-[10px] text-center
                    text-violet-300/60 mt-4">
                    CBE Expense Management System
                </p>
            </div>

        </aside>
    );
}

export default Sidebar;
