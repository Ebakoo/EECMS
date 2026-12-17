
import { useEffect, useState } from "react";

import {
    getExpensesByClaim,
    addExpense,
    updateExpense,
    deleteExpense
} from "../api/expenseApi";
import { getActiveCategories } from "../api/categoryApi";
import ExpenseAttachment from "./ExpenseAttachement";
import Modal from "./Modal";

const emptyForm = {
    categoryId: "",
    expenseDate: "",
    description: "",
    quantity: "",
    unitPrice: ""
};

function ClaimExpenses({ claimId, editable }) {
    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [modal, setModal] = useState(null);
    const [processing, setProcessing] = useState(false);

    const showNotice = (title, description, status = "success") => {
        setModal({
            type: "notice",
            title,
            description,
            status
        });
    };

    const fetchData = async () => {
        try {
            const [expenseData, categoryData] = await Promise.all([
                getExpensesByClaim(claimId),
                getActiveCategories()
            ]);

            setExpenses(expenseData);
            setCategories(categoryData);

            return true;
        } catch (err) {
            console.error("Error loading expenses:", err);

            showNotice(
                "Loading Failed",
                "Unable to load expenses or categories. Please try again.",
                "error"
            );

            return false;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchData();
    }, [claimId]);

    const closeModal = () => {
        if (processing) return;
        setModal(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setProcessing(true);

            const expenseData = {
                ...formData,
                categoryId: Number(formData.categoryId),
                quantity: formData.quantity,
                unitPrice: formData.unitPrice
            };

            if (editingId) {
                await updateExpense(claimId, editingId, expenseData);
            } else {
                await addExpense(claimId, expenseData);
            }

            const wasEditing = Boolean(editingId);

            resetForm();

            const loaded = await fetchData();

            if (loaded) {
                showNotice(
                    "Success",
                    wasEditing
                        ? "Expense updated successfully."
                        : "Expense added successfully."
                );
            }
        } catch (err) {
            console.error("Error saving expense:", err);

            showNotice(
                "Operation Failed",
                err.response?.data?.message ||
                (typeof err.response?.data === "string"
                    ? err.response.data
                    : "Unable to save expense. Please try again."),
                "error"
            );
        } finally {
            setSaving(false);
            setProcessing(false);
        }
    };

    const handleEdit = (expense) => {
        setEditingId(expense.id);

        setFormData({
            categoryId: String(expense.categoryId),
            expenseDate: expense.expenseDate,
            description: expense.description,
            quantity: String(expense.quantity),
            unitPrice: String(expense.unitPrice)
        });
    };

    const handleDelete = (expense) => {
        setModal({
            type: "confirm",
            title: "Delete Expense",
            description: `Are you sure you want to delete the expense "${expense.description}"? This action cannot be undone.`,
            expenseId: expense.id
        });
    };

    const handleConfirmDelete = async () => {
        if (!modal?.expenseId) return;

        try {
            setProcessing(true);

            await deleteExpense(claimId, modal.expenseId);

            setModal(null);

            const loaded = await fetchData();

            if (loaded) {
                showNotice(
                    "Expense Deleted",
                    "The expense has been deleted successfully."
                );
            }
        } catch (err) {
            console.error("Error deleting expense:", err);

            showNotice(
                "Delete Failed",
                err.response?.data?.message ||
                "Unable to delete this expense. Please try again.",
                "error"
            );
        } finally {
            setProcessing(false);
        }
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const selectedCategory = categories.find(
        category => Number(category.id) === Number(formData.categoryId)
    );

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

    if (loading) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
                    <p className="text-sm text-slate-500">
                        Loading expenses...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-w-0 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">

            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-xl">
                    💳
                </div>

                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        Expenses
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Expenses recorded under this claim.
                    </p>
                </div>
            </div>

            {/* Expense form */}
            {editable && (
                <div className="overflow-hidden rounded-2xl border border-violet-100">
                    <div className="flex items-center gap-3 bg-gradient-to-r from-violet-50 to-indigo-50 px-5 py-4">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-violet-600 shadow-sm">
                            {editingId ? "✎" : "+"}
                        </div>

                        <div>
                            <h3 className="font-semibold text-slate-800">
                                {editingId ? "Edit Expense" : "Add New Expense"}
                            </h3>
                            <p className="text-xs text-slate-500">
                                Enter the details of this expense.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 p-5">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Category *
                                </label>

                                <select
                                    name="categoryId"
                                    value={formData.categoryId}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">Select a category</option>

                                    {categories.map(category => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Expense Date *
                                </label>

                                <input
                                    type="date"
                                    name="expenseDate"
                                    value={formData.expenseDate}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Quantity *
                                </label>

                                <input
                                    type="number"
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    min="1"
                                    step="1"
                                    required
                                    placeholder="e.g. 2"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Unit Price *
                                </label>

                                <input
                                    type="number"
                                    name="unitPrice"
                                    value={formData.unitPrice}
                                    onChange={handleChange}
                                    min="0"
                                    step="1"
                                    required
                                    placeholder="e.g. 500.00"
                                    className={inputClass}
                                />

                                <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="text-xs text-slate-400">
                                        Maximum allowed per unit
                                    </span>

                                    {selectedCategory ? (
                                        <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">
                                            {formatAmount(selectedCategory.maxAmountPerUnit)}
                                        </span>
                                    ) : (
                                        <span className="text-xs text-slate-400">
                                            Select a category first
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Description *
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                    required
                                    placeholder="Describe this expense..."
                                    className={`${inputClass} resize-y`}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel Edit
                                </button>
                            )}

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-violet-800 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Expense"
                                        : "+ Add Expense"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {!editable && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">
                        <span className="mr-2">🔒</span>
                        This claim is not currently editable.
                    </p>
                </div>
            )}

            {/* Expense table */}
            {expenses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                    <div className="mb-3 text-3xl">🧾</div>

                    <p className="font-semibold text-slate-700">
                        No expenses added yet
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        {editable
                            ? "Use the form above to add an expense to this claim."
                            : "There are no expense records under this claim."}
                    </p>
                </div>
            ) : (
                <div className="w-full min-w-0 rounded-xl border border-slate-200">

                    <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-4">
                        <div>
                            <h3 className="font-semibold text-slate-800">
                                Expense Records
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                {expenses.length} expense(s) recorded
                            </p>
                        </div>
                    </div>

                    {/* Horizontal scrolling only when necessary */}
                    <div className="w-full min-w-0 overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-4">Category</th>
                                    <th className="px-4 py-4">Date</th>
                                    <th className="px-4 py-4">Description</th>
                                    <th className="px-4 py-4 text-right">Quantity</th>
                                    <th className="px-4 py-4 text-right">Unit Price</th>
                                    <th className="px-4 py-4 text-right">Line Total</th>
                                    <th className="px-4 py-4 text-right">Allowed</th>
                                    <th className="px-4 py-4 text-right">Disallowed</th>

                                    {editable && (
                                        <th className="px-4 py-4">Actions</th>
                                    )}

                                    <th className="px-4 py-4">Receipt</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {expenses.map(expense => (
                                    <tr
                                        key={expense.id}
                                        className="transition hover:bg-violet-50/30"
                                    >
                                        <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-800">
                                            {expense.categoryName}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-slate-500">
                                            {expense.expenseDate}
                                        </td>

                                        <td className="max-w-xs px-4 py-4 text-slate-600">
                                            {expense.description}
                                        </td>

                                        <td className="px-4 py-4 text-right text-slate-600">
                                            {expense.quantity}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-right text-slate-600">
                                            {formatAmount(expense.unitPrice)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-slate-800">
                                            {formatAmount(expense.lineTotal)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-green-700">
                                            {formatAmount(expense.allowedTotal)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-red-600">
                                            {formatAmount(expense.disallowedTotal)}
                                        </td>

                                        {editable && (
                                            <td className="px-4 py-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(expense)}
                                                        className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(expense)}
                                                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        )}

                                        <td className="px-4 py-4">
                                            <ExpenseAttachment
                                                expenseId={expense.id}
                                                claimId={claimId}
                                                editable={editable}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={modal?.type === "confirm"}
                onClose={closeModal}
                title={modal?.title}
                type="confirm"
                onConfirm={handleConfirmDelete}
                confirmText="Yes, Delete"
                loading={processing}
            >
                <p className="text-sm text-slate-600 leading-relaxed">
                    {modal?.description}
                </p>

                <p className="text-xs text-slate-400 mt-3">
                    This action cannot be undone.
                </p>
            </Modal>

            {/* Success / Error Notification Modal */}
            <Modal
                isOpen={modal?.type === "notice"}
                onClose={closeModal}
                title={modal?.title}
                type="notice"
                status={modal?.status}
                showCancel={false}
            >
                <div className="text-center py-2">
                    <div className={`w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold ${
                        modal?.status === "success"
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
                        className="px-6 py-2.5 rounded-lg bg-violet-700 text-white text-sm font-semibold hover:bg-violet-800"
                    >
                        Okay
                    </button>
                </div>
            </Modal>

        </div>
    );
}

export default ClaimExpenses;
