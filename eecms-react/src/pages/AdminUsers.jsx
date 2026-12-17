
import { useCallback, useEffect, useState } from "react";
import {
    getAllUsers,
    changeUserRole,
    changeUserDepartment,
    changeUserStatus
} from "../api/adminApi";
import Modal from "../components/Modal";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [modal, setModal] = useState(null);
    const [department, setDepartment] = useState("");

    const [error, setError] = useState("");

    const loadUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllUsers();
            setUsers(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Failed to load users."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const getErrorMessage = (err, fallback) => {
        return typeof err.response?.data === "string"
            ? err.response.data
            : err.response?.data?.message || fallback;
    };

    // Open confirmation modal
    const openConfirmation = (title, description, action, payload) => {
        setModal({
            type: "confirm",
            title,
            description,
            action,
            payload
        });
    };

    // Open department input modal
    const handleDepartmentChange = (user) => {
        setDepartment(user.department || "");

        setModal({
            type: "department",
            title: "Change Department",
            user
        });
    };

    // Open role confirmation
    const handleRoleChange = (userId, newRole) => {
        const user = users.find(u => u.id === userId);

        if (!user || user.role === "SUPERADMIN") return;
        if (user.role === newRole) return;

        openConfirmation(
            "Change User Role",
            `Are you sure you want to change ${user.username}'s role to ${newRole.replaceAll("_", " ")}?`,
            "role",
            { userId, newRole }
        );
    };

    // Open account status confirmation
    const handleStatusChange = (user) => {
        if (user.role === "SUPERADMIN") return;

        const newStatus = !user.active;

        openConfirmation(
            newStatus ? "Activate Account" : "Deactivate Account",
            `Are you sure you want to ${newStatus ? "activate" : "deactivate"} ${user.username}'s account?`,
            "status",
            { userId: user.id, newStatus }
        );
    };

    // Execute confirmed action
    const handleConfirm = async () => {
        if (!modal || modal.type !== "confirm") return;

        const { action, payload } = modal;

        try {
            setProcessing(true);
            setError("");

            if (action === "role") {
                await changeUserRole(payload.userId, payload.newRole);
            }

            if (action === "status") {
                await changeUserStatus(
                    payload.userId,
                    payload.newStatus
                );
            }

            setModal({
                type: "notice",
                status: "success",
                title: "Operation Successful",
                description:
                    action === "role"
                        ? "User role updated successfully."
                        : payload.newStatus
                            ? "Account activated successfully."
                            : "Account deactivated successfully."
            });

            await loadUsers();

        } catch (err) {
            setModal({
                type: "notice",
                status: "error",
                title: "Operation Failed",
                description: getErrorMessage(
                    err,
                    "Unable to complete this operation."
                )
            });

            await loadUsers();

        } finally {
            setProcessing(false);
        }
    };

    // Save department
    const handleDepartmentSubmit = async () => {
        const newDepartment = department.trim();

        if (!newDepartment) {
            setModal({
                type: "notice",
                status: "error",
                title: "Invalid Department",
                description: "Department cannot be empty."
            });
            return;
        }

        try {
            setProcessing(true);

            await changeUserDepartment(
                modal.user.id,
                newDepartment
            );

            setModal({
                type: "notice",
                status: "success",
                title: "Department Updated",
                description: "User department updated successfully."
            });

            await loadUsers();

        } catch (err) {
            setModal({
                type: "notice",
                status: "error",
                title: "Update Failed",
                description: getErrorMessage(
                    err,
                    "Failed to update department."
                )
            });

        } finally {
            setProcessing(false);
        }
    };

    const closeModal = () => {
        if (processing) return;
        setModal(null);
    };

    const filteredUsers = users.filter((user) => {
        const fullName = [
            user.firstName,
            user.middleName,
            user.lastName
        ].filter(Boolean).join(" ");

        const searchValue = search.toLowerCase();

        return (
            fullName.toLowerCase().includes(searchValue) ||
            user.username.toLowerCase().includes(searchValue) ||
            (user.department || "").toLowerCase().includes(searchValue) ||
            user.role.toLowerCase().includes(searchValue)
        );
    });

    const activeCount = users.filter(user => user.active).length;
    const inactiveCount = users.length - activeCount;

    const formatRole = (role) => role.replaceAll("_", " ");

    const roleStyle = (role) => {
        switch (role) {
            case "SUPERADMIN":
                return "bg-violet-100 text-violet-800";
            case "MANAGER":
                return "bg-indigo-50 text-indigo-700";
            case "FINANCE_OFFICER":
                return "bg-amber-50 text-amber-700";
            default:
                return "bg-slate-100 text-slate-700";
        }
    };

    if (loading) {
        return (
            <div className="min-h-[350px] flex flex-col items-center
                justify-center gap-4">
                <div className="w-11 h-11 border-4 border-violet-100
                    border-t-violet-700 rounded-full animate-spin" />
                <p className="text-sm text-slate-500">
                    Loading users...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-7">

            {/* Heading */}
            <section className="relative overflow-hidden rounded-2xl
                bg-gradient-to-r from-violet-950 via-violet-900
                to-violet-700 p-7 sm:p-8 text-white shadow-lg">

                <div className="absolute -right-10 -top-20 w-64 h-64
                    rounded-full border border-white/10" />

                <div className="absolute -right-2 -top-12 w-48 h-48
                    rounded-full border border-white/10" />

                <div className="relative z-10">
                    <span className="text-xs font-semibold tracking-widest
                        text-violet-200 uppercase">
                        Administration
                    </span>

                    <h1 className="text-3xl font-bold mt-3">
                        User Management
                    </h1>

                    <p className="text-violet-100/80 mt-2 text-sm sm:text-base">
                        Manage employee roles, departments and account access.
                    </p>
                </div>
            </section>

            {/* Loading error */}
            {error && (
                <div className="flex items-start gap-3 bg-red-50
                    border border-red-200 text-red-700 p-4
                    rounded-xl text-sm">
                    <span className="font-bold">!</span>
                    <p>{String(error)}</p>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    {
                        title: "Total Users",
                        value: users.length,
                        icon: "♙",
                        style: "bg-violet-100 text-violet-700"
                    },
                    {
                        title: "Active Accounts",
                        value: activeCount,
                        icon: "✓",
                        style: "bg-emerald-50 text-emerald-600"
                    },
                    {
                        title: "Inactive Accounts",
                        value: inactiveCount,
                        icon: "⊗",
                        style: "bg-red-50 text-red-600"
                    }
                ].map((item) => (
                    <div
                        key={item.title}
                        className="bg-white border border-slate-200
                            rounded-2xl p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    {item.title}
                                </p>

                                <p className="text-3xl font-bold
                                    text-slate-900 mt-2">
                                    {item.value}
                                </p>
                            </div>

                            <div className={`w-12 h-12 rounded-xl
                                flex items-center justify-center
                                text-xl font-bold ${item.style}`}>
                                {item.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search and Refresh */}
            <section className="bg-white border border-slate-200
                rounded-2xl p-5 shadow-sm">

                <div className="flex flex-col lg:flex-row gap-4
                    lg:items-center lg:justify-between">

                    <div className="relative flex-1 max-w-2xl">
                        <svg className="absolute left-4 top-1/2
                            -translate-y-1/2 w-5 h-5 text-slate-400"
                            fill="none" stroke="currentColor"
                            strokeWidth="1.8" viewBox="0 0 24 24">
                            <circle cx="11" cy="11" r="7" />
                            <path d="m16 16 4 4" />
                        </svg>

                        <input
                            type="text"
                            placeholder="Search by name, username, department or role..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-slate-50 border
                                border-slate-200 rounded-xl pl-12 pr-4
                                py-3 text-sm outline-none
                                focus:bg-white focus:border-violet-500
                                focus:ring-4 focus:ring-violet-500/10
                                transition"
                        />
                    </div>

                    <button
                        onClick={loadUsers}
                        className="flex items-center justify-center
                            gap-2 px-5 py-3 rounded-xl
                            bg-violet-700 text-white text-sm
                            font-semibold hover:bg-violet-800
                            transition shadow-md shadow-violet-100"
                    >
                        <span>↻</span>
                        Refresh Users
                    </button>
                </div>

                <p className="text-xs text-slate-400 mt-4">
                    Showing{" "}
                    <strong className="text-slate-700">
                        {filteredUsers.length}
                    </strong>{" "}
                    of {users.length} users
                </p>
            </section>

            {/* Users Table */}
            <section className="bg-white border border-slate-200
                rounded-2xl shadow-sm overflow-hidden">

                <div className="px-6 py-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-800">
                        Registered Users
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Update roles, departments and account status.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left whitespace-nowrap">

                        <thead className="bg-violet-50/70
                            text-violet-900 text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-5 py-4 font-semibold">User</th>
                                <th className="px-5 py-4 font-semibold">Username</th>
                                <th className="px-5 py-4 font-semibold">Department</th>
                                <th className="px-5 py-4 font-semibold">Role</th>
                                <th className="px-5 py-4 font-semibold">Status</th>
                                <th className="px-5 py-4 font-semibold">Account Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filteredUsers.map((user) => {
                                const fullName = [
                                    user.firstName,
                                    user.middleName,
                                    user.lastName
                                ].filter(Boolean).join(" ");

                                return (
                                    <tr
                                        key={user.id}
                                        className="hover:bg-violet-50/30 transition-colors"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10
                                                    rounded-full bg-gradient-to-br
                                                    from-violet-500 to-violet-800
                                                    text-white flex items-center
                                                    justify-center font-bold
                                                    shadow-sm">
                                                    {user.firstName?.charAt(0)?.toUpperCase() || "U"}
                                                </div>

                                                <span className="font-semibold text-slate-800">
                                                    {fullName}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-slate-500">
                                            @{user.username}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <span className="text-slate-700">
                                                    {user.department || "Not assigned"}
                                                </span>

                                                <button
                                                    onClick={() => handleDepartmentChange(user)}
                                                    className="text-xs font-semibold
                                                        text-violet-700 hover:text-violet-900"
                                                >
                                                    Edit
                                                </button>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <select
                                                value={user.role}
                                                onChange={(e) => handleRoleChange(
                                                    user.id,
                                                    e.target.value
                                                )}
                                                disabled={user.role === "SUPERADMIN"}
                                                className={`border-0 rounded-lg
                                                    px-3 py-2 text-xs font-semibold
                                                    outline-none focus:ring-2
                                                    focus:ring-violet-500
                                                    disabled:opacity-70
                                                    ${roleStyle(user.role)}`}
                                            >
                                                <option value="EMPLOYEE">Employee</option>
                                                <option value="MANAGER">Manager</option>
                                                <option value="FINANCE_OFFICER">Finance Officer</option>

                                                {user.role === "SUPERADMIN" && (
                                                    <option value="SUPERADMIN">Superadmin</option>
                                                )}
                                            </select>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex
                                                items-center gap-2 px-3 py-1.5
                                                rounded-full text-xs font-semibold
                                                ${user.active
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-red-50 text-red-700"
                                                }`}>
                                                <span className={`w-1.5 h-1.5
                                                    rounded-full
                                                    ${user.active
                                                        ? "bg-emerald-500"
                                                        : "bg-red-500"
                                                    }`} />

                                                {user.active ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() => handleStatusChange(user)}
                                                disabled={user.role === "SUPERADMIN"}
                                                className={`px-3 py-2 rounded-lg
                                                    text-xs font-semibold transition
                                                    disabled:opacity-40
                                                    disabled:cursor-not-allowed
                                                    ${user.active
                                                        ? "bg-red-50 text-red-600 hover:bg-red-600 hover:text-white"
                                                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                                                    }`}
                                            >
                                                {user.active ? "Deactivate" : "Activate"}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}

                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-16 text-center">
                                        <div className="text-3xl text-slate-300 mb-3">
                                            ⌕
                                        </div>

                                        <p className="font-semibold text-slate-700">
                                            No users found
                                        </p>

                                        <p className="text-sm text-slate-400 mt-1">
                                            Try another search term.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            
{/* Confirmation Modal */}
<Modal
    isOpen={modal?.type === "confirm"}
    onClose={closeModal}
    title={modal?.title}
    type="confirm"
    onConfirm={handleConfirm}
    confirmText={processing ? "Processing..." : "Confirm"}
    loading={processing}
>
    <p className="text-sm text-slate-600 leading-relaxed">
        {modal?.description}
    </p>

    <p className="text-xs text-slate-400 mt-3">
        Please confirm that you want to proceed.
    </p>
</Modal>

{/* Department Modal */}
<Modal
    isOpen={modal?.type === "department"}
    onClose={closeModal}
    title={modal?.title}
    type="department"
    onConfirm={handleDepartmentSubmit}
    confirmText="Save Department"
    loading={processing}
>
    <p className="text-sm text-slate-600 mb-4">
        Update the department assigned to{" "}
        <strong className="text-slate-800">
            {modal?.user?.username}
        </strong>.
    </p>

    <label className="block text-sm font-semibold
        text-slate-700 mb-2">
        Department
    </label>

    <input
        type="text"
        autoFocus
        value={department}
        onChange={(e) => setDepartment(e.target.value)}
        onKeyDown={(e) => {
            if (e.key === "Enter" && !processing) {
                handleDepartmentSubmit();
            }
        }}
        placeholder="Enter department name"
        disabled={processing}
        className="w-full border border-slate-200
            rounded-xl px-4 py-3 text-sm outline-none
            focus:border-violet-500
            focus:ring-4 focus:ring-violet-500/10"
    />
</Modal>

{/* Success / Error Notification */}
<Modal
    isOpen={modal?.type === "notice"}
    onClose={closeModal}
    title={modal?.title}
    type="notice"
    status={modal?.status}
    showCancel={false}
>
    <div className="text-center py-2">
        <div className={`w-14 h-14 rounded-full
            mx-auto mb-4 flex items-center justify-center
            text-2xl font-bold
            ${modal?.status === "success"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}>
            {modal?.status === "success" ? "✓" : "!"}
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
            {modal?.description}
        </p>
    </div>

    <div className="flex justify-end mt-5">
        <button
            type="button"
            onClick={closeModal}
            className="px-6 py-2.5 rounded-lg
                bg-violet-700 text-white text-sm
                font-semibold hover:bg-violet-800"
        >
            Okay
        </button>
    </div>
</Modal>

        </div>
    );
}

export default AdminUsers;
