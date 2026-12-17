
import { useEffect, useState } from "react";
import {
    uploadAttachment,
    getAttachments,
    downloadAttachment
} from "../api/attachementApi";
import Modal from "./Modal";

function ExpenseAttachment({ claimId, expenseId, editable }) {

    const [file, setFile] = useState(null);
    const [attachments, setAttachments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [downloadingId, setDownloadingId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [showReceipts, setShowReceipts] = useState(false);

    const fetchAttachments = async () => {
        try {
            setLoading(true);
            const data = await getAttachments(claimId, expenseId);
            setAttachments(data);
            return true;
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load receipts."
            );
            return false;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (claimId && expenseId) {
            fetchAttachments();
        }
    }, [claimId, expenseId]);

    const closeReceipts = () => {
        if (uploading || downloadingId !== null) return;

        setShowReceipts(false);
        setFile(null);
        setMessage("");
        setError("");
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];

        setMessage("");
        setError("");

        if (!selectedFile) {
            setFile(null);
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            setError("Only PDF, JPG, JPEG and PNG files are allowed.");
            setFile(null);
            e.target.value = "";
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError("File size must not exceed 10 MB.");
            setFile(null);
            e.target.value = "";
            return;
        }

        setFile(selectedFile);
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select a receipt first.");
            return;
        }

        try {
            setUploading(true);
            setError("");
            setMessage("");

            await uploadAttachment(claimId, expenseId, file);

            setMessage("Receipt uploaded successfully.");
            setFile(null);

            const input = document.getElementById(`receipt-${expenseId}`);
            if (input) input.value = "";

            await fetchAttachments();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to upload receipt."
            );
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (attachment) => {
        try {
            setDownloadingId(attachment.id);
            setError("");

            const response = await downloadAttachment(
                claimId,
                expenseId,
                attachment.id
            );

            const url = window.URL.createObjectURL(
                new Blob([response.data], {
                    type: attachment.contentType
                })
            );

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", attachment.fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to download receipt."
            );
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={() => {
                    setShowReceipts(true);
                    setMessage("");
                    setError("");
                    fetchAttachments();
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
            >
                <span>📎</span>
                Receipts ({attachments.length})
            </button>

            <Modal
                isOpen={showReceipts}
                onClose={closeReceipts}
                title="Expense Receipts"
                type="department"
                size="md"
                showCancel={false}
            >
                <div className="space-y-4">

                    {/* Close button moved to the top */}
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={closeReceipts}
                            disabled={uploading || downloadingId !== null}
                            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Close
                        </button>
                    </div>

                    {/* Receipt count */}
                    <div className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Uploaded receipts
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Receipts attached to this expense
                            </p>
                        </div>

                        <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-bold text-violet-700">
                            {attachments.length}
                        </span>
                    </div>

                    {/* Messages */}
                    {message && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Receipt list */}
                    <div>
                        <h4 className="mb-2 text-sm font-semibold text-slate-700">
                            Receipt files
                        </h4>

                        <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                            {loading ? (
                                <div className="rounded-xl border border-slate-200 py-8 text-center text-sm text-slate-500">
                                    Loading receipts...
                                </div>
                            ) : attachments.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-8 text-center">
                                    <p className="text-2xl">📄</p>
                                    <p className="mt-2 text-sm font-medium text-slate-600">
                                        No receipts uploaded yet
                                    </p>
                                </div>
                            ) : (
                                attachments.map((attachment) => (
                                    <div
                                        key={attachment.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-lg">
                                                📎
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-700">
                                                    {attachment.fileName}
                                                </p>
                                                <p className="mt-0.5 text-xs text-slate-400">
                                                    {attachment.contentType}
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleDownload(attachment)}
                                            disabled={downloadingId !== null}
                                            className="shrink-0 rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-800 disabled:opacity-50"
                                        >
                                            {downloadingId === attachment.id
                                                ? "Downloading..."
                                                : "Download"}
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Upload section */}
                    {editable && (
                        <div className="border-t border-slate-200 pt-4">
                            <h4 className="mb-2 text-sm font-semibold text-slate-700">
                                Upload a receipt
                            </h4>

                            <input
                                id={`receipt-${expenseId}`}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                                disabled={uploading}
                                className="block w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-600 file:mr-4 file:border-0 file:bg-violet-100 file:px-4 file:py-3 file:text-sm file:font-semibold file:text-violet-700 hover:file:bg-violet-200"
                            />

                            <p className="mt-2 text-xs text-slate-400">
                                PDF, JPG, JPEG or PNG. Maximum size: 10 MB.
                            </p>

                            {file && (
                                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                                    <span className="truncate text-xs font-medium text-slate-600">
                                        {file.name}
                                    </span>
                                    <span className="shrink-0 text-xs text-slate-400">
                                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                                    </span>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={handleUpload}
                                disabled={!file || uploading}
                                className="mt-3 w-full rounded-lg bg-violet-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                                {uploading ? "Uploading..." : "Upload Receipt"}
                            </button>
                        </div>
                    )}

                </div>
            </Modal>
        </>
    );
}

export default ExpenseAttachment;
