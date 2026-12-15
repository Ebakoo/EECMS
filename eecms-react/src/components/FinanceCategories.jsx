import { useEffect, useState } from "react";
import {
    getActiveCategories,
    createCategory
} from "../api/categoryApi";

const emptyForm = {
    name: "",
    description: "",
    maxAmountPerUnit: "",
    receiptRequired: false
};

function FinanceCategories() {
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(emptyForm);

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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

        setForm(previous => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        try {
            setCreating(true);

            await createCategory({
                ...form,
                maxAmountPerUnit: Number(form.maxAmountPerUnit)
            });

            setForm(emptyForm);
            setSuccess("Expense category created successfully.");

            await fetchCategories();

        } catch (err) {
            console.error("Error creating category:", err);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to create category."
            );
        } finally {
            setCreating(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Expense Categories
                </h1>

                <p className="text-sm text-slate-500 mt-1">
                    Create and manage the categories employees use
                    when recording expenses.
                </p>
            </div>

            {/* Messages */}
            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg">
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 text-green-700 p-4 rounded-lg">
                    {success}
                </div>
            )}

            {/* Create Category Form */}
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">

                <h2 className="text-lg font-semibold text-slate-800">
                    Create New Category
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Category Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                placeholder="e.g. Transport"
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Maximum Amount Per Unit
                            </label>

                            <input
                                type="number"
                                name="maxAmountPerUnit"
                                value={form.maxAmountPerUnit}
                                onChange={handleChange}
                                min="0.01"
                                step="0.01"
                                required
                                placeholder="e.g. 500.00"
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Describe this category..."
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                            />
                        </div>

                        <div className="sm:col-span-2 flex items-center gap-2">
                            <input
                                type="checkbox"
                                name="receiptRequired"
                                checked={form.receiptRequired}
                                onChange={handleChange}
                                id="receiptRequired"
                            />

                            <label
                                htmlFor="receiptRequired"
                                className="text-sm text-slate-700"
                            >
                                Receipt is required for this category
                            </label>
                        </div>

                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={creating}
                            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            {creating ? "Creating..." : "Create Category"}
                        </button>
                    </div>

                </form>
            </div>

            {/* Existing Categories */}
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">

                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Active Categories
                    </h2>

                    <button
                        onClick={fetchCategories}
                        className="text-sm text-blue-600 hover:underline"
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p className="text-slate-500">
                        Loading categories...
                    </p>
                ) : categories.length === 0 ? (
                    <p className="text-slate-500">
                        No active categories available.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-3">Category</th>
                                    <th className="p-3">Description</th>
                                    <th className="p-3">Maximum Per Unit</th>
                                    <th className="p-3">Receipt Required</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {categories.map(category => (
                                    <tr key={category.id}>
                                        <td className="p-3 font-medium">
                                            {category.name}
                                        </td>

                                        <td className="p-3">
                                            {category.description || "-"}
                                        </td>

                                        <td className="p-3">
                                            {Number(
                                                category.maxAmountPerUnit || 0
                                            ).toLocaleString(undefined, {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                            })}
                                        </td>

                                        <td className="p-3">
                                            {category.receiptRequired
                                                ? "Yes"
                                                : "No"}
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