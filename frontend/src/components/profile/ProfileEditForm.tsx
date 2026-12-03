import { useState, type FormEvent } from "react";
import type { User } from "../../types/hotel";
import { updateProfileSchema, type UpdateProfileInput } from "../../lib/schemas";

interface ProfileEditFormProps {
  user: User;
  isSubmitting: boolean;
  onSave: (data: UpdateProfileInput) => Promise<void>;
  onError: (message: string) => void;
}

export function ProfileEditForm({
  user,
  isSubmitting,
  onSave,
  onError,
}: ProfileEditFormProps) {
  const [form, setForm] = useState<UpdateProfileInput>({
    username: user.username,
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    email: user.email,
    image: user.image ?? "",
    biography: user.biography ?? "",
    password: "",
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = updateProfileSchema.safeParse(form);
    if (!parsed.success) {
      onError(parsed.error.issues[0]?.message ?? "Invalid profile data");
      return;
    }

    const payload: UpdateProfileInput = { ...parsed.data };
    if (!payload.password) delete payload.password;
    await onSave(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "grid", gap: "0.85rem", marginTop: "0.5rem" }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <div className="field">
          <label htmlFor="prof-firstName">First Name</label>
          <input
            id="prof-firstName"
            value={form.firstName ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
          />
        </div>
        <div className="field">
          <label htmlFor="prof-lastName">Last Name</label>
          <input
            id="prof-lastName"
            value={form.lastName ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="prof-email">Email</label>
        <input
          id="prof-email"
          type="email"
          value={form.email ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />
      </div>

      <div className="field">
        <label htmlFor="prof-image">Avatar Image URL</label>
        <input
          id="prof-image"
          type="url"
          value={form.image ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
        />
      </div>

      <div className="field">
        <label htmlFor="prof-bio">Biography</label>
        <textarea
          id="prof-bio"
          rows={3}
          value={form.biography ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, biography: e.target.value }))}
        />
      </div>

      <div className="field">
        <label htmlFor="prof-password">New Password (leave blank to keep current)</label>
        <input
          id="prof-password"
          type="password"
          value={form.password ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}