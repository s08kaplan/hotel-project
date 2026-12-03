import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ErrorDialogProps {
  message: string | null;
  onClose: () => void;
  autoCloseMs?: number;
}

export function ErrorModal({
  message,
  onClose,
  autoCloseMs = 3500,
}: ErrorDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (message) {
      if (!dialog.open) dialog.showModal();
      const timer = window.setTimeout(() => {
        dialog.close();
        onClose();
      }, autoCloseMs);
      return () => window.clearTimeout(timer);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [message, autoCloseMs, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      onClose={onClose}
      aria-labelledby="error-dialog-title"
    >
      <div style={{ display: "grid", gap: "1rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            id="error-dialog-title"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              color: "#fca5a5",
              fontWeight: 700,
            }}
          >
            <AlertTriangle size={20} />
            <span>Action Could Not Be Completed</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
          >
            <X size={16} />
          </button>
        </div>

        <p style={{ color: "var(--text-primary)" }}>{message}</p>
      </div>
    </dialog>
  );
}