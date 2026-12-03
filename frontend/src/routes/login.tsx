import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema, type LoginInput } from "../lib/schemas";
import { useLoginMutation } from "../hooks/useHotelQueries";
import { ErrorModal } from "../components/ErrorModal";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();

  const [form, setForm] = useState<LoginInput>({
    username: "",
    email: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof LoginInput, string>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});
    setServerError(null);

    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof LoginInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof LoginInput | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      await loginMutation.mutateAsync({
        username: parsed.data.username || undefined,
        email: parsed.data.email || undefined,
        password: parsed.data.password,
      });
      navigate({ to: "/rooms", search: { bedType: undefined } });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Credentials are wrong, please check your login details."
      );
    }
  };

  return (
    <section
      style={{
        maxWidth: "28rem",
        margin: "2.5rem auto",
        padding: "1.75rem",
        borderRadius: "var(--radius-md)",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
      }}
    >
      <ErrorModal message={serverError} onClose={() => setServerError(null)} />

      <h1 style={{ fontFamily: "var(--font-display)", marginBottom: "1.25rem" }}>
        Sign In
      </h1>

      <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "1rem" }}>
        <div className="field">
          <label htmlFor="login-username">Username</label>
          <input
            id="login-username"
            type="text"
            autoComplete="username"
            value={form.username ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
          />
          {fieldErrors.username && (
            <span className="field-error">{fieldErrors.username}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={form.email ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          {fieldErrors.email && (
            <span className="field-error">{fieldErrors.email}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="login-password">Password</label>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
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
          {fieldErrors.password && (
            <span className="field-error">{fieldErrors.password}</span>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? "Signing in..." : "Login"}
        </button>
      </form>

      <p style={{ marginTop: "1rem", color: "var(--text-muted)" }}>
        Don&apos;t have an account?{" "}
        <Link to="/register" style={{ color: "var(--accent)" }}>
          Register
        </Link>
      </p>
    </section>
  );
}