
import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
    getActiveCategories,
    createCategory,
    updateCategory,
    deactivateCategory,
    deleteCategory
} from "../api/categoryApi";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";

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
    const [processing, setProcessing] = useState(false);

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [modal, setModal] = useState(null);

    const isFinanceOfficer = user?.role === "FINANCE_OFFICER";
    const isSuperAdmin = user?.role === "SUPERADMIN";

    const getErrorMessage = (err, fallback) => {
        return typeof err.response?.data === "string"
            ? err.response.data
            : err.response?.data?.message || fallback;
    };

    const showNotice = (title, description, status = "success") => {
        setModal({
            type: "notice",
            status,
            title,
            description
        });
    };

    const fetchCategories = useCallback(async () => {
        try {
            const data = await getActiveCategories();
            setCategories(data);
            return true;
        } catch (err) {
            console.error("Error loading categories:", err);

            showNotice(
                "Unable to Load Categories",
                getErrorMessage(err, "Unable to load categories."),
                "error"
            );

            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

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

        if (!isFinanceOfficer || processing) return;

        try {
            setProcessing(true);

            const categoryData = {
                ...form,
                maxAmountPerUnit: Number(form.maxAmountPerUnit)
            };

            if (editingId) {
                await updateCategory(editingId, categoryData);

                resetForm();

                const loaded = await fetchCategories();

                if (loaded) {
                    showNotice(
                        "Category Updated",
                        "Category updated successfully."
                    );
                }
            } else {
                await createCategory(categoryData);

                resetForm();

                const loaded = await fetchCategories();

                if (loaded) {
                    showNotice(
                        "Category Created",
                        "Category created successfully."
                    );
                }
            }

        } catch (err) {
            console.error("Error saving category:", err);

            showNotice(
                "Operation Failed",
                getErrorMessage(err, "Unable to save category."),
                "error"
            );
        } finally {
            setProcessing(false);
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

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Open deactivate confirmation
    const handleDeactivate = (category) => {
        if (!isFinanceOfficer) return;

        setModal({
            type: "confirm",
            action: "deactivate",
            category,
            title: "Deactivate Category",
            description: `Are you sure you want to deactivate "${category.name}"? Employees will no longer be able to select this category.`
        });
    };

    // Open permanent delete confirmation
    const handleDelete = (category) => {
        if (!isSuperAdmin) return;

        setModal({
            type: "confirm",
            action: "delete",
            category,
            title: "Permanently Delete Category",
            description: `Are you sure you want to PERMANENTLY DELETE "${category.name}"? This action cannot be undone.`
        });
    };

    // Execute confirmed action
    const handleConfirm = async () => {
        if (!modal || modal.type !== "confirm" || processing) return;

        const { action, category } = modal;

        try {
            setProcessing(true);

            if (action === "deactivate") {
                await deactivateCategory(category.id);

                if (editingId === category.id) {
                    resetForm();
                }

                const loaded = await fetchCategories();

                if (loaded) {
                    showNotice(
                        "Category Deactivated",
                        "Category deactivated successfully."
                    );
                }
            }

            if (action === "delete") {
                await deleteCategory(category.id);

                const loaded = await fetchCategories();

                if (loaded) {
                    showNotice(
                        "Category Deleted",
                        "Category permanently deleted successfully."
                    );
                }
            }

        } catch (err) {
            console.error("Error processing category:", err);

            showNotice(
                "Operation Failed",
                getErrorMessage(
                    err,
                    action === "delete"
                        ? "Unable to delete category."
                        : "Unable to deactivate category."
                ),
                "error"
            );
        } finally {
            setProcessing(false);
        }
    };

    const closeModal = () => {
        if (processing) return;
        setModal(null);
    };

    const inputClass = `w-full rounded-lg border border-slate-200
        bg-white px-4 py-2.5 text-sm text-slate-800
        outline-none transition
        focus:border-violet-500 focus:ring-2 focus:ring-violet-100`;

    if (!isFinanceOfficer && !isSuperAdmin) {
        return <Navigate to="/" replace />;
    }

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
                                    step="1"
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
                                disabled={processing}
                                className="px-5 py-2.5 rounded-lg
                                    bg-violet-700 text-white text-sm
                                    font-semibold hover:bg-violet-800
                                    shadow-sm transition disabled:opacity-50"
                            >
                                {editingId ? "Update Category" : "Create Category"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    disabled={processing}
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
                                                {category.receiptRequired
                                                    ? "Required"
                                                    : "Not required"}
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

            {/* Confirmation Modal */}
            <Modal
                isOpen={modal?.type === "confirm"}
                onClose={closeModal}
                title={modal?.title}
                type="confirm"
                onConfirm={handleConfirm}
                confirmText={
                    modal?.action === "delete"
                        ? "Delete Permanently"
                        : "Deactivate"
                }
                loading={processing}
            >
                <p className="text-sm text-slate-600 leading-relaxed">
                    {modal?.description}
                </p>

                <p className="text-xs text-slate-400 mt-3">
                    Please confirm that you want to proceed.
                </p>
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

export default FinanceCategories;
