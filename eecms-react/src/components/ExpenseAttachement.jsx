import { useEffect, useState } from "react";
import { uploadAttachment, getAttachments, downloadAttachment } from "../api/attachementApi";


function ExpenseAttachment({ claimId, expenseId, editable }) {

    const [file, setFile] = useState(null);
    const [attachments, setAttachments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [downloadingId, setDownloadingId] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [showReceipts, setShowReceipts] = useState(false);

    // Load existing attachments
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

    // Validate selected file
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

    // Upload receipt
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

            // Clear the file input
            const fileInput = document.getElementById(
                `receipt-${expenseId}`
            );

            if (fileInput) {
                fileInput.value = "";
            }

            // Reload the attachment list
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

    // Download receipt
    const handleDownload = async (attachment) => {
        try {
            setDownloadingId(attachment.id);
            setError("");

            const fileData = await downloadAttachment(
                claimId,
                expenseId,
                attachment.id
            );

            // Create a temporary URL for the file
            const fileUrl = window.URL.createObjectURL(fileData);

            // Create a temporary download link
            const link = document.createElement("a");

            link.href = fileUrl;
            link.download = attachment.fileName;

            document.body.appendChild(link);
            link.click();

            // Clean up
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
        <div className="min-w-28 space-y-2">

    <button
        type="button"
        onClick={() => setShowReceipts(!showReceipts)}
        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
    >
        {showReceipts ? "Hide receipts" : `Receipts (${attachments.length})`}
    </button>

    {showReceipts && (
        <div className="absolute right-2 z-50 bg-white border border-slate-200 shadow-lg rounded-lg p-3 w-64 max-w-[calc(100vw-2rem)] space-y-3">

            {loading ? (
                <p className="text-sm text-slate-500">Loading...</p>
            ) : attachments.length === 0 ? (
                <p className="text-sm text-slate-500">No receipts uploaded.</p>
            ) : (
                attachments.map(attachment => (
                    <div key={attachment.id} className="flex justify-between gap-2">
                        <span className="text-sm truncate">
                            {attachment.fileName}
                        </span>

                        <button
                            type="button"
                            onClick={() => handleDownload(attachment)}
                            disabled={downloadingId === attachment.id}
                            className="text-xs text-blue-600"
                        >
                            {downloadingId === attachment.id ? "..." : "Download"}
                        </button>
                    </div>
                ))
            )}

            {editable && (
                <>
                    <input
                        id={`receipt-${expenseId}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileChange}
                        disabled={uploading}
                        className="w-full text-xs"
                    />

                    <button
                        type="button"
                        onClick={handleUpload}
                        disabled={!file || uploading}
                        className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded"
                    >
                        {uploading ? "Uploading..." : "Upload"}
                    </button>
                </>
            )}

            {message && <p className="text-xs text-green-600">{message}</p>}
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    )}
</div>
    );
}

export default ExpenseAttachment;