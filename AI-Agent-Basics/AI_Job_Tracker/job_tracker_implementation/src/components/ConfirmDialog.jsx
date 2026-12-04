export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "Delete job",
  variant = "danger",
  onCancel,
  onConfirm,
}) {
  return (
    <div className="dialog-backdrop" onMouseDown={onCancel}>
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-symbol danger-symbol" aria-hidden="true">
          !
        </div>
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-message">{message}</p>
        <div className="dialog-actions">
          <button className="button button-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            className={`button ${variant === "danger" ? "button-danger" : "button-primary"}`}
            onClick={onConfirm}
            autoFocus
          >
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
