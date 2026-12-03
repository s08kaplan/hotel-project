import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { contactSchema, type ContactInput } from "../lib/schemas";
import { apiRequest } from "../lib/api";
import { useCurrentUser } from "../hooks/useHotelQueries";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  const { data: user } = useCurrentUser();

  const [form, setForm] = useState<ContactInput>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactInput, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setSentNotice(null);

    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ContactInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactInput | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/messages", {
        method: "POST",
        body: JSON.stringify({
          content: parsed.data.message,
          userId: user?._id,
        }),
      });
      setForm({ name: "", email: "", message: "" });
      setSentNotice("Your message has been sent successfully.");
    } catch (err) {
      setErrors({
        message: err instanceof Error ? err.message : "Could not send message.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(20rem, 1fr))",
        gap: "2rem",
        alignItems: "start",
      }}
    >
      <section
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
          padding: "1.75rem",
        }}
      >
        <h1 style={{ fontFamily: "var(--font-display)", marginBottom: "1rem" }}>
          Contact Us
        </h1>

        <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "1rem" }}>
          <div className="field">
            <label htmlFor="contact-name">Your Name</label>
            <input
              id="contact-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="contact-email">Your Email</label>
            <input
              id="contact-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="contact-message">Your Message</label>
            <textarea
              id="contact-message"
              rows={5}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            />
            {errors.message && <span className="field-error">{errors.message}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={16} />
            <span>{submitting ? "Sending..." : "Send Message"}</span>
          </button>

          {sentNotice && <p style={{ color: "#86efac" }}>{sentNotice}</p>}
        </form>
      </section>

      <aside
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
          padding: "1.75rem",
          display: "grid",
          gap: "1rem",
        }}
      >
        <h2>Hotel Information</h2>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <MapPin size={18} color="var(--accent)" />
          <span>123 Ocean Drive, Miami Beach, FL 33139, USA</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <Phone size={18} color="var(--accent)" />
          <span>+1 (305) 555-1234</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <Mail size={18} color="var(--accent)" />
          <span>info@pyscripthotel.com</span>
        </div>
      </aside>
    </div>
  );
}