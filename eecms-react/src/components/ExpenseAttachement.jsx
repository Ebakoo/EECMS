
import { useEffect, useState } from "react";
import {
    uploadAttachment,
    getAttachments,
    downloadAttachment
} from "../api/attachementApi";

function ExpenseAttachment({ claimId, expenseId, editable }) {
    const [file, setFile] = useState(null);
    const [attachments, setAttachments] = useState([]);

    const [loading, setLoading] = useState(true);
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
        } catch (err) {
            console.error("Failed to load attachments:", err);
            setError("Unable to load receipts.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttachments();
    }, [claimId, expenseId]);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];

        setMessage("");
        setError("");

        if (!selectedFile) {
            setFile(null);
            return;
        }

        const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];
        const fileName = selectedFile.name.toLowerCase();

        const validExtension = allowedExtensions.some(
            extension => fileName.endsWith(extension)
        );

        if (!validExtension) {
            setError("Only PDF, JPG and PNG files are allowed.");
            setFile(null);
            e.target.value = "";
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError("File size cannot exceed 10 MB.");
            setFile(null);
            e.target.value = "";
            return;
        }

        setFile(selectedFile);
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select a file first.");
            return;
        }

        try {
            setUploading(true);
            setError("");
            setMessage("");

            await uploadAttachment(claimId, expenseId, file);

            setMessage("Receipt uploaded successfully.");
            setFile(null);

            const fileInput = document.getElementById(
                `receipt-${expenseId}`
            );

            if (fileInput) {
                fileInput.value = "";
            }

            await fetchAttachments();

        } catch (err) {
            console.error("Attachment upload failed:", err);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                      "Unable to upload receipt."
            );
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (attachment) => {
        try {
            setDownloadingId(attachment.id);
            setError("");

            const fileData = await downloadAttachment(
                claimId,
                expenseId,
                attachment.id
            );

            const fileUrl = window.URL.createObjectURL(fileData);
            const link = document.createElement("a");

            link.href = fileUrl;
            link.download = attachment.fileName;

            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(fileUrl);

        } catch (err) {
            console.error("Download failed:", err);
            setError("Unable to download this receipt.");
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <div className="relative min-w-28">
            <button
                type="button"
                onClick={() => setShowReceipts(!showReceipts)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg
                    text-xs font-semibold transition
                    ${showReceipts
                        ? "bg-violet-100 text-violet-800"
                        : "bg-violet-50 text-violet-700 hover:bg-violet-100"
                    }`}
            >
                <span>📎</span>
                {showReceipts ? "Hide receipts" : `Receipts (${attachments.length})`}
                <span className="text-[10px]">
                    {showReceipts ? "▲" : "▼"}
                </span>
            </button>

            {showReceipts && (
                <div className="absolute right-0 top-full mt-2 z-50
                    bg-white border border-violet-100 shadow-xl
                    rounded-xl p-4 w-72 max-w-[calc(100vw-2rem)]
                    space-y-4">

                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800 text-sm">
                            Expense Receipts
                        </h3>

                        <span className="text-xs bg-violet-100
                            text-violet-700 px-2 py-1 rounded-full">
                            {attachments.length} file(s)
                        </span>
                    </div>

                    {loading ? (
                        <p className="text-sm text-slate-500 py-2">
                            Loading receipts...
                        </p>
                    ) : attachments.length === 0 ? (
                        <div className="text-center py-4 bg-slate-50 rounded-lg">
                            <p className="text-2xl mb-2">📄</p>
                            <p className="text-sm text-slate-500">
                                No receipts uploaded yet.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                            {attachments.map(attachment => (
                                <div
                                    key={attachment.id}
                                    className="flex items-center justify-between
                                        gap-2 p-2.5 rounded-lg bg-slate-50
                                        border border-slate-100"
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="text-lg">📄</span>
                                        <span className="text-xs text-slate-700
                                            font-medium truncate">
                                            {attachment.fileName}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleDownload(attachment)}
                                        disabled={downloadingId === attachment.id}
                                        className="text-xs font-semibold text-violet-700
                                            hover:text-violet-900 disabled:opacity-50
                                            shrink-0"
                                    >
                                        {downloadingId === attachment.id
                                            ? "Downloading..."
                                            : "Download"}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {editable && (
                        <div className="border-t border-slate-100 pt-3 space-y-3">
                            <p className="text-xs font-semibold text-slate-700">
                                Upload a receipt
                            </p>

                            <input
                                id={`receipt-${expenseId}`}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                                disabled={uploading}
                                className="w-full text-xs text-slate-600
                                    file:mr-3 file:px-3 file:py-2
                                    file:rounded-lg file:border-0
                                    file:bg-violet-50 file:text-violet-700
                                    file:font-semibold hover:file:bg-violet-100
                                    file:cursor-pointer"
                            />

                            <p className="text-[11px] text-slate-400">
                                PDF, JPG or PNG. Maximum size: 10 MB.
                            </p>

                            <button
                                type="button"
                                onClick={handleUpload}
                                disabled={!file || uploading}
                                className="w-full px-3 py-2 rounded-lg
                                    bg-violet-700 text-white text-xs
                                    font-semibold hover:bg-violet-800
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    transition"
                            >
                                {uploading ? "Uploading..." : "Upload Receipt"}
                            </button>
                        </div>
                    )}

                    {message && (
                        <p className="text-xs text-green-700 bg-green-50
                            p-2 rounded-lg">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="text-xs text-red-700 bg-red-50
                            p-2 rounded-lg">
                            {error}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default ExpenseAttachment;
