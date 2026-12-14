
import { useCallback, useEffect, useState } from "react";

import {
    getAllUsers,
    changeUserRole,
    changeUserDepartment,
    changeUserStatus
} from "../api/adminApi";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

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

    // Change user role
    const handleRoleChange = async (userId, newRole) => {
        const confirmed = window.confirm(
            `Are you sure you want to change this user's role to ${newRole}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await changeUserRole(userId, newRole);

            setMessage("User role updated successfully.");

            await loadUsers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Failed to update user role."
            );
        }
    };

    // Change user department
    const handleDepartmentChange = async (userId, currentDepartment) => {
        const newDepartment = window.prompt(
            "Enter the new department:",
            currentDepartment || ""
        );

        if (newDepartment === null) return;

        if (!newDepartment.trim()) {
            setError("Department cannot be empty.");
            return;
        }

        try {
            setError("");
            setMessage("");

            await changeUserDepartment(userId, newDepartment.trim());

            setMessage("User department updated successfully.");

            await loadUsers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Failed to update department."
            );
        }
    };

    // Activate or deactivate account
    const handleStatusChange = async (user) => {
        const newStatus = !user.active;

        const action = newStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${user.username}'s account?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await changeUserStatus(user.id, newStatus);

            setMessage(
                newStatus
                    ? "Account activated successfully."
                    : "Account deactivated successfully."
            );

            await loadUsers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Failed to update account status."
            );
        }
    };

    // Search users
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

    if (loading) {
        return <p className="p-6">Loading users...</p>;
    }

    return (
        <div className="p-6 space-y-6">

            {/* Page heading */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    User Management
                </h1>

                <p className="text-gray-500 mt-1">
                    Manage employee roles, departments, and account status.
                </p>
            </div>

            {/* Messages */}
            {error && (
                <div className="bg-red-100 text-red-700 p-3 rounded">
                    {String(error)}
                </div>
            )}

            {message && (
                <div className="bg-green-100 text-green-700 p-3 rounded">
                    {message}
                </div>
            )}

            {/* Search and refresh */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between">

                <input
                    type="text"
                    placeholder="Search by name, username, department or role..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border rounded-lg px-4 py-2 w-full sm:max-w-md"
                />

                <button
                    onClick={loadUsers}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800"
                >
                    Refresh
                </button>

            </div>

            {/* User count */}
            <p className="text-sm text-gray-600">
                Showing {filteredUsers.length} of {users.length} users
            </p>

            {/* Users table */}
            <div className="overflow-x-auto bg-white rounded-lg shadow">

                <table className="w-full text-sm text-left">

                    <thead className="bg-gray-100 text-gray-700">
                        <tr>
                            <th className="p-3">Name</th>
                            <th className="p-3">Username</th>
                            <th className="p-3">Department</th>
                            <th className="p-3">Role</th>
                            <th className="p-3">Account Status</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {filteredUsers.map((user) => {

                            const fullName = [
                                user.firstName,
                                user.middleName,
                                user.lastName
                            ].filter(Boolean).join(" ");

                            return (
                                <tr
                                    key={user.id}
                                    className="border-t hover:bg-gray-50"
                                >

                                    <td className="p-3 font-medium">
                                        {fullName}
                                    </td>

                                    <td className="p-3">
                                        {user.username}
                                    </td>

                                    <td className="p-3">
                                        <div className="flex items-center gap-2">
                                            <span>
                                                {user.department || "Not assigned"}
                                            </span>

                                            <button
                                                onClick={() =>
                                                    handleDepartmentChange(
                                                        user.id,
                                                        user.department
                                                    )
                                                }
                                                className="text-blue-600 hover:underline"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    </td>

                                    <td className="p-3">
                                        <select
                                            value={user.role}
                                            onChange={(e) =>
                                                handleRoleChange(
                                                    user.id,
                                                    e.target.value
                                                )
                                            }
                                            disabled={user.role === "SUPERADMIN"}
                                            className="border rounded px-2 py-1 disabled:bg-gray-100"
                                        >
                                            <option value="EMPLOYEE">
                                                Employee
                                            </option>

                                            <option value="MANAGER">
                                                Manager
                                            </option>

                                            <option value="FINANCE_OFFICER">
                                                Finance Officer
                                            </option>

                                            {user.role === "SUPERADMIN" && (
                                                <option value="SUPERADMIN">
                                                    Superadmin
                                                </option>
                                            )}
                                        </select>
                                    </td>

                                    <td className="p-3">
                                        <span
                                            className={
                                                user.active
                                                    ? "text-green-700 font-medium"
                                                    : "text-red-700 font-medium"
                                            }
                                        >
                                            {user.active ? "Active" : "Inactive"}
                                        </span>
                                    </td>

                                    <td className="p-3">
                                        <button
                                            onClick={() =>
                                                handleStatusChange(user)
                                            }
                                            disabled={user.role === "SUPERADMIN"}
                                            className={
                                                user.active
                                                    ? "bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                                                    : "bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                                            }
                                        >
                                            {user.active
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>
                                    </td>

                                </tr>
                            );
                        })}

                        {filteredUsers.length === 0 && (
                            <tr>
                                <td
                                    colSpan="6"
                                    className="text-center p-6 text-gray-500"
                                >
                                    No users found.
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default AdminUsers;
