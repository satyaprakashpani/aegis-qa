export default function Toast({ toast, onDismiss, onUndo }) {
  if (!toast) return null;

  return (
    <div
      className={`toast toast-${toast.type ?? "success"}`}
      role={toast.type === "error" ? "alert" : "status"}
    >
      <span>{toast.message}</span>
      {toast.undo && (
        <button className="toast-action" onClick={onUndo}>
          Undo
        </button>
      )}
      <button
        className="icon-button toast-close"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        ×
      </button>
    </div>
  );
}
