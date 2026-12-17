
function Modal({
    isOpen,
    onClose,
    title,
    children,
    type = "confirm",
    status = "success",
    onConfirm,
    confirmText = "Confirm",
    cancelText = "Cancel",
    loading = false,
    showCancel = true,
    size = "md"
}) {
    if (!isOpen) return null;

    const widthStyles = {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg"
    };

    const getIcon = () => {
        if (type === "department") return "✎";
        if (type === "notice") return status === "success" ? "✓" : "!";
        if (type === "confirm") return "?";
        return "✦";
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center
                justify-center bg-slate-950/60 backdrop-blur-sm p-4"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !loading) {
                    onClose?.();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                className={`w-full ${widthStyles[size] || widthStyles.md}
                    bg-white rounded-2xl shadow-2xl overflow-hidden
                    animate-in fade-in zoom-in-95 duration-200`}
            >
                {/* Modal Header */}
                <div className="bg-violet-950 px-6 py-5
                    flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl
                        bg-white/10 text-white flex items-center
                        justify-center text-xl">
                        {getIcon()}
                    </div>

                    <div>
                        <h3 className="text-lg font-bold text-white">
                            {title}
                        </h3>

                        <p className="text-xs text-violet-200 mt-0.5">
                            CBE Expense Management System
                        </p>
                    </div>
                </div>

                {/* Modal Body */}
                <div className="p-6">
                    {children}
                </div>

                {/* Modal Footer */}
                {(onConfirm || showCancel) && (
                    <div className="px-6 py-4 bg-slate-50
                        border-t border-slate-100 flex justify-end gap-3">

                        {showCancel && (
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                className="px-5 py-2.5 rounded-lg
                                    border border-slate-200
                                    text-slate-600 text-sm font-semibold
                                    hover:bg-white disabled:opacity-50"
                            >
                                {cancelText}
                            </button>
                        )}

                        {onConfirm && (
                            <button
                                type="button"
                                onClick={onConfirm}
                                disabled={loading}
                                className="px-5 py-2.5 rounded-lg
                                    bg-violet-700 text-white text-sm
                                    font-semibold hover:bg-violet-800
                                    disabled:opacity-50"
                            >
                                {loading ? "Processing..." : confirmText}
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Modal;
