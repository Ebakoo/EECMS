
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {

    const { user } = useAuth();

    const employeeLinks = [
        { name: "Dashboard", path: "/" },
        { name: "My Claims", path: "/claims" },
        { name: "Create Claim", path: "/claims/create" },
        { name: "Approval History", path: "/approval-history" },

    ];

    const managerLinks = [
        { name: "Dashboard", path: "/" },
        { name: "Pending Claims", path: "/manager/claims" },
        { name: "Approval History", path: "/approval-history" },
    ];

    const financeLinks = [
    { name: "Dashboard", path: "/" },
    { name: "Finance Review", path: "/finance/claims" },
    { name: "Manage Categories", path: "/finance/categories" },
    { name: "Approval History", path: "/approval-history" },
    ];

    const adminLinks = [
        { name: "Dashboard", path: "/" },
        { name: "Users Management", path: "/admin/users" },
        { name: "Approval History", path: "/approval-history" },
    ];

    let links = [];

    if (user.role === "EMPLOYEE") {
        links = employeeLinks;
    } else if (user.role === "MANAGER") {
        links = managerLinks;
    } else if (user.role === "FINANCE_OFFICER") {
        links = financeLinks;
    } else if (user.role === "SUPERADMIN") {
        links = adminLinks;
    }

    

    return (
        <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">

            <h1 className="text-2xl font-bold mb-10">
                EECMS
            </h1>

            <nav className="space-y-2">

                {links.map((link) => (

                    <NavLink
                        key={link.path}
                        to={link.path}
                        end={link.path === "/"}
                        className={({ isActive }) =>
                            `block px-4 py-3 rounded-lg transition ${
                                isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800"
                            }`
                        }
                    >
                        {link.name}
                    </NavLink>
                ))}
                     <NavLink
                        to="/change-password"
                        className={({ isActive }) =>
                        `block px-4 py-3 rounded-lg transition ${
                        isActive
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-800"
                        }` }>
                            🔒 Change Password
                    </NavLink>

            </nav>

        </aside>
    );
}

export default Sidebar;
