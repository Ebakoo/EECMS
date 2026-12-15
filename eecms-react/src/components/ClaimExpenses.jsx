
import { useEffect, useState } from "react";
import { getExpensesByClaim, addExpense, updateExpense, deleteExpense } from "../api/expenseApi";
import { getActiveCategories } from "../api/categoryApi";
import ExpenseAttachment from "./ExpenseAttachement";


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
    const [error, setError] = useState("");

    const fetchData = async () => {
        try {
            setError("");

            const [expenseData, categoryData] = await Promise.all([
                getExpensesByClaim(claimId),
                getActiveCategories()
            ]);

            setExpenses(expenseData);
            setCategories(categoryData);
        } catch (err) {
            console.error("Error loading expenses:", err);
            setError("Unable to load expenses or categories.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [claimId]);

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
        setError("");

        try {
            setSaving(true);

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

            resetForm();
            await fetchData();

        } catch (err) {
            console.error("Error saving expense:", err);

            setError(
                err.response?.data?.message ||
                (typeof err.response?.data === "string"
                    ? err.response.data
                    : "Unable to save expense.")
            );
        } finally {
            setSaving(false);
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

        setError("");
    };

    const handleDelete = async (expenseId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmed) return;

        try {
            setError("");
            await deleteExpense(claimId, expenseId);
            await fetchData();

        } catch (err) {
            console.error("Error deleting expense:", err);
            setError("Unable to delete this expense.");
        }
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    if (loading) {
        return <p className="text-slate-500">Loading expenses...</p>;
    }

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">

            <div>
                <h2 className="text-lg font-semibold text-slate-800">
                    Expenses
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                    Expenses recorded under this claim.
                </p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                    {error}
                </div>
            )}

            {/* Expense form */}
            {editable && (
                <form
                    onSubmit={handleSubmit}
                    className="border border-slate-200 rounded-lg p-5 space-y-4"
                >
                    <h3 className="font-semibold text-slate-800">
                        {editingId ? "Edit Expense" : "Add New Expense"}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Category
                            </label>

                            <select
                                name="categoryId"
                                value={formData.categoryId}
                                onChange={handleChange}
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                            >
                                <option value="">Select a category</option>
                               

                                {categories.map(category => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Expense Date
                            </label>

                            <input
                                type="date"
                                name="expenseDate"
                                value={formData.expenseDate}
                                onChange={handleChange}
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Quantity
                            </label>

                            <input
                                type="number"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                min="0.001"
                                step="0.001"
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                placeholder="e.g. 2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Unit Price
                            </label>

                            <input
                                type="number"
                                name="unitPrice"
                                value={formData.unitPrice}
                                onChange={handleChange}
                                min="0.01"
                                step="0.01"
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                placeholder="e.g. 500.00"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="2"
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                placeholder="Describe this expense..."
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 justify-end">
                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                disabled={saving}
                                className="px-4 py-2 border rounded-lg hover:bg-slate-50"
                            >
                                Cancel Edit
                            </button>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Expense"
                                    : "Add Expense"}
                        </button>
                    </div>
                </form>
            )}

            {!editable && (
                <p className="text-sm text-slate-500">
                    This claim is not currently editable.
                </p>
            )}

            {/* Expense table */}
            {expenses.length === 0 ? (
                <p className="text-slate-500 py-4">
                    No expenses have been added to this claim yet.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="p-3">Category</th>
                                <th className="p-3">Date</th>
                                <th className="p-3">Description</th>
                                <th className="p-3">Quantity</th>
                                <th className="p-3">Unit Price</th>
                                <th className="p-3">Line Total</th>
                                <th className="p-3">Allowed</th>
                                <th className="p-3">Disallowed</th>
                                {editable && (
                                    <th className="p-3">Actions</th>
                                    
                                )}
                                <th className="p-3">Receipt</th>
                            </tr>
                        </thead>

                        <tbody>
                            {expenses.map(expense => (
                                <tr
                                    key={expense.id}
                                    className="border-t hover:bg-slate-50"
                                >
                                    <td className="p-3 font-medium">
                                        {expense.categoryName}
                                    </td>

                                    <td className="p-3">
                                        {expense.expenseDate}
                                    </td>

                                    <td className="p-3">
                                        {expense.description}
                                    </td>

                                    <td className="p-3">
                                        {expense.quantity}
                                    </td>

                                    <td className="p-3">
                                        {formatAmount(expense.unitPrice)}
                                    </td>

                                    <td className="p-3">
                                        {formatAmount(expense.lineTotal)}
                                    </td>

                                    <td className="p-3 text-green-700">
                                        {formatAmount(expense.allowedTotal)}
                                    </td>

                                    <td className="p-3 text-red-600">
                                        {formatAmount(expense.disallowedTotal)}
                                    </td>

                                    {editable && (
                                        <td className="p-3">
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => handleEdit(expense)}
                                                    className="text-blue-600 hover:underline"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(expense.id)}
                                                    className="text-red-600 hover:underline"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                    <td className="p-3">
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
            )}
        </div>
    );
}

export default ClaimExpenses;
