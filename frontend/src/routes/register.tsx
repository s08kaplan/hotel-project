import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { registerSchema, type RegisterInput } from "../lib/schemas";
import { useLoginMutation, useRegisterMutation } from "../hooks/useHotelQueries";
import { ErrorModal } from "../components/ErrorModal";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();
  const loginMutation = useLoginMutation();

  const [form, setForm] = useState<RegisterInput>({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    image: "",
    biography: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RegisterInput, string>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});
    setServerError(null);

    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof RegisterInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RegisterInput | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      await registerMutation.mutateAsync(parsed.data);
      await loginMutation.mutateAsync({
        username: parsed.data.username,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      navigate({ to: "/rooms", search: { bedType: undefined } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed.";
      if (msg.includes("duplicate") && msg.includes("username")) {
        setServerError("Username has already been taken.");
      } else if (msg.includes("duplicate") && msg.includes("email")) {
        setServerError("Email has already been taken.");
      } else {
        setServerError(msg);
      }
    }
  };

  const isBusy = registerMutation.isPending || loginMutation.isPending;

  return (
    <section
      style={{
        maxWidth: "32rem",
        margin: "2rem auto",
        padding: "1.75rem",
        borderRadius: "var(--radius-md)",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
      }}
    >
      <ErrorModal message={serverError} onClose={() => setServerError(null)} />

      <h1 style={{ fontFamily: "var(--font-display)", marginBottom: "1.25rem" }}>
        Create Account
      </h1>

      <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "0.9rem" }}>
        <div className="field">
          <label htmlFor="reg-username">Username</label>
          <input
            id="reg-username"
            type="text"
            value={form.username}
            onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
          />
          {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div className="field">
            <label htmlFor="reg-firstName">First Name</label>
            <input
              id="reg-firstName"
              type="text"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            />
            {fieldErrors.firstName && <span className="field-error">{fieldErrors.firstName}</span>}
          </div>

          <div className="field">
            <label htmlFor="reg-lastName">Last Name</label>
            <input
              id="reg-lastName"
              type="text"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            />
            {fieldErrors.lastName && <span className="field-error">{fieldErrors.lastName}</span>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="reg-password">Password</label>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <div className="field">
          <label htmlFor="reg-image">Avatar Image URL (optional)</label>
          <input
            id="reg-image"
            type="url"
            value={form.image ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
          />
          {fieldErrors.image && <span className="field-error">{fieldErrors.image}</span>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={isBusy}>
          {isBusy ? "Creating account..." : "Register"}
        </button>
      </form>

      <p style={{ marginTop: "1rem", color: "var(--text-muted)" }}>
        Already have an account?{" "}
        <Link to="/login" style={{ color: "var(--accent)" }}>
          Login
        </Link>
      </p>
    </section>
  );
}