import { useEffect, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/unauthorized")({
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    const timer = window.setTimeout(() => {
      navigate({ to: "/", replace: true });
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      onClose={() => navigate({ to: "/", replace: true })}
    >
      <div style={{ display: "grid", gap: "1rem" }}>
        <h2>Authorization Required</h2>
        <p style={{ color: "var(--text-muted)" }}>
          You do not have permission to view that page. Redirecting to home in 5 seconds...
        </p>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate({ to: "/", replace: true })}
          >
            Go Home
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate({ to: "/login", replace: true })}
          >
            Login
          </button>
        </div>
      </div>
    </dialog>
  );
}