import { CheckCircle2, AlertCircle, X, RotateCw } from "lucide-react";

export function Toast({ toast, onClose }) {
  if (!toast || !toast.message) return null;

  const isError = toast.type === "error";

  return (
    <div
      className={`toast-banner ${isError ? "toast-error" : "toast-success"}`}
      role={isError ? "alert" : "status"}
    >
      <div className="toast-content">
        {isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
        <span>{toast.message}</span>
      </div>

      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function ErrorRetryBanner({ title = "Connection Error", message, onRetry }) {
  if (!message) return null;

  return (
    <div className="error-retry-card" role="alert">
      <div className="error-retry-text">
        <AlertCircle size={20} />
        <div>
          <strong>{title}:</strong> {message}
        </div>
      </div>

      {onRetry && (
        <button type="button" className="retry-btn" onClick={onRetry}>
          <RotateCw size={16} />
          Retry
        </button>
      )}
    </div>
  );
}
