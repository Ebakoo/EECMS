
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
    getActiveCategories,
    createCategory,
    updateCategory,
    deactivateCategory,
    deleteCategory
} from "../api/categoryApi";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
    name: "",
    description: "",
    maxAmountPerUnit: "",
    receiptRequired: false
};

function FinanceCategories() {
    const { user } = useAuth();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const isFinanceOfficer = user?.role === "FINANCE_OFFICER";
    const isSuperAdmin = user?.role === "SUPERADMIN";

    if (!isFinanceOfficer && !isSuperAdmin) {
        return <Navigate to="/" replace />;
    }

    const fetchCategories = async () => {
        try {
            setError("");
            const data = await getActiveCategories();
            setCategories(data);
        } catch (err) {
            console.error("Error loading categories:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load categories."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isFinanceOfficer) return;

        try {
            setError("");
            setSuccess("");

            const categoryData = {
                ...form,
                maxAmountPerUnit: Number(form.maxAmountPerUnit)
            };

            if (editingId) {
                await updateCategory(editingId, categoryData);
                setSuccess("Category updated successfully.");
            } else {
                await createCategory(categoryData);
                setSuccess("Category created successfully.");
            }

            resetForm();
            await fetchCategories();

        } catch (err) {
            console.error("Error saving category:", err);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to save category."
            );
        }
    };

    const handleEdit = (category) => {
        if (!isFinanceOfficer) return;

        setEditingId(category.id);

        setForm({
            name: category.name || "",
            description: category.description || "",
            maxAmountPerUnit: category.maxAmountPerUnit ?? "",
            receiptRequired: category.receiptRequired ?? false
        });

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDeactivate = async (category) => {
        if (!isFinanceOfficer) return;

        const confirmed = window.confirm(
            `Deactivate "${category.name}"?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await deactivateCategory(category.id);

            setSuccess("Category deactivated successfully.");

            if (editingId === category.id) {
                resetForm();
            }

            await fetchCategories();

        } catch (err) {
            console.error("Error deactivating category:", err);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to deactivate category."
            );
        }
    };

    const handleDelete = async (category) => {
        if (!isSuperAdmin) return;

        const confirmed = window.confirm(
            `PERMANENTLY DELETE "${category.name}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await deleteCategory(category.id);

            setSuccess("Category permanently deleted.");
            await fetchCategories();

        } catch (err) {
            console.error("Error deleting category:", err);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to delete category."
            );
        }
    };

    const inputClass = `w-full rounded-lg border border-slate-200
        bg-white px-4 py-2.5 text-sm text-slate-800
        outline-none transition
        focus:border-violet-500 focus:ring-2 focus:ring-violet-100`;

    return (
        <div className="max-w-6xl mx-auto space-y-6">

            {/* Page Heading */}
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-violet-100
                    flex items-center justify-center text-2xl">
                    📂
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Expense Categories
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage the categories employees use when recording expenses.
                    </p>
                </div>
            </div>

            {/* Notifications */}
            {error && (
                <div className="flex items-start gap-3 bg-red-50
                    border border-red-100 text-red-700 p-4 rounded-xl">
                    <span>⚠️</span>
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {success && (
                <div className="flex items-start gap-3 bg-green-50
                    border border-green-100 text-green-700 p-4 rounded-xl">
                    <span>✓</span>
                    <p className="text-sm">{success}</p>
                </div>
            )}

            {/* Finance Officer: Create / Edit Form */}
            {isFinanceOfficer && (
                <div className="bg-white rounded-2xl border border-slate-200
                    shadow-sm overflow-hidden">

                    <div className="px-6 py-5 border-b border-slate-100
                        flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-violet-100
                            text-violet-700 flex items-center justify-center">
                            {editingId ? "✏️" : "+"}
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                {editingId ? "Edit Category" : "Create Category"}
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Define the expense category and its reimbursement limit.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-5">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-semibold
                                    text-slate-700 mb-2">
                                    Category Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                    placeholder="e.g. Transportation"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold
                                    text-slate-700 mb-2">
                                    Maximum Amount Per Unit
                                </label>

                                <input
                                    type="number"
                                    name="maxAmountPerUnit"
                                    value={form.maxAmountPerUnit}
                                    onChange={handleChange}
                                    required
                                    min="0"
                                    step="0.01"
                                    className={inputClass}
                                    placeholder="0.00"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold
                                text-slate-700 mb-2">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                className={inputClass}
                                rows="3"
                                placeholder="Describe when this expense category should be used..."
                            />
                        </div>

                        <label className="flex items-center gap-3 p-4
                            bg-violet-50 border border-violet-100 rounded-xl
                            cursor-pointer hover:bg-violet-100/70 transition">
                            <input
                                type="checkbox"
                                name="receiptRequired"
                                checked={form.receiptRequired}
                                onChange={handleChange}
                                className="w-4 h-4 accent-violet-700"
                            />

                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Receipt required
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Employees must attach a receipt for this category.
                                </p>
                            </div>
                        </label>

                        <div className="flex flex-wrap gap-3 pt-2">
                            <button
                                type="submit"
                                className="px-5 py-2.5 rounded-lg
                                    bg-violet-700 text-white text-sm
                                    font-semibold hover:bg-violet-800
                                    shadow-sm transition"
                            >
                                {editingId ? "Update Category" : "Create Category"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-5 py-2.5 rounded-lg
                                        border border-slate-200 text-slate-600
                                        text-sm font-semibold hover:bg-slate-50
                                        transition"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            )}

            {/* Categories Table */}
            <div className="bg-white rounded-2xl border border-slate-200
                shadow-sm overflow-hidden">

                <div className="p-6 border-b border-slate-100
                    flex flex-wrap justify-between items-center gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Active Categories
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            {categories.length} active categor{categories.length === 1 ? "y" : "ies"}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchCategories}
                        className="inline-flex items-center gap-2 px-4 py-2
                            rounded-lg border border-violet-200
                            text-violet-700 text-sm font-semibold
                            hover:bg-violet-50 transition"
                    >
                        ↻ Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="p-10 text-center">
                        <p className="text-sm text-slate-500">
                            Loading categories...
                        </p>
                    </div>
                ) : categories.length === 0 ? (
                    <div className="p-10 text-center">
                        <div className="text-4xl mb-3">📂</div>
                        <p className="font-semibold text-slate-700">
                            No active categories
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                            There are currently no active expense categories.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">

                            <thead className="bg-violet-50/70 text-violet-900">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Category
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Description
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Maximum Per Unit
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Receipt Required
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {categories.map(category => (
                                    <tr
                                        key={category.id}
                                        className="hover:bg-violet-50/30 transition"
                                    >
                                        <td className="px-5 py-4">
                                            <span className="font-semibold text-slate-800">
                                                {category.name}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {category.description || "-"}
                                        </td>

                                        <td className="px-5 py-4 font-medium
                                            text-slate-700 tabular-nums">
                                            {Number(
                                                category.maxAmountPerUnit || 0
                                            ).toLocaleString(undefined, {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                            })}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex px-2.5 py-1
                                                rounded-full text-xs font-semibold
                                                ${category.receiptRequired
                                                    ? "bg-violet-100 text-violet-800"
                                                    : "bg-slate-100 text-slate-600"
                                                }`}>
                                                {category.receiptRequired ? "Required" : "Not required"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex flex-wrap gap-3">

                                                {isFinanceOfficer && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEdit(category)}
                                                            className="text-violet-700
                                                                hover:text-violet-900
                                                                font-semibold text-xs"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeactivate(category)}
                                                            className="text-orange-600
                                                                hover:text-orange-800
                                                                font-semibold text-xs"
                                                        >
                                                            Deactivate
                                                        </button>
                                                    </>
                                                )}

                                                {isSuperAdmin && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(category)}
                                                        className="text-red-600
                                                            hover:text-red-800
                                                            font-semibold text-xs"
                                                    >
                                                        Delete
                                                    </button>
                                                )}

                                            </div>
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

export default FinanceCategories;
