import { Pencil, UserCircle2, X } from "lucide-react";
import type { User } from "../../types/hotel";
import type { UpdateProfileInput } from "../../lib/schemas";
import { ProfileEditForm } from "./ProfileEditForm";

interface ProfileCardProps {
  user: User;
  editing: boolean;
  isSaving: boolean;
  onToggleEdit: () => void;
  onSaveProfile: (data: UpdateProfileInput) => Promise<void>;
  onError: (message: string) => void;
}

export function ProfileCard({
  user,
  editing,
  isSaving,
  onToggleEdit,
  onSaveProfile,
  onError,
}: ProfileCardProps) {
  return (
    <section
      style={{
        padding: "1.75rem",
        borderRadius: "var(--radius-md)",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        display: "grid",
        gap: "1rem",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {user.image ? (
            <img
              src={user.image}
              alt={user.username}
              width={84}
              height={84}
              style={{ borderRadius: "50%", objectFit: "cover" }}
            />
          ) : (
            <UserCircle2 size={72} />
          )}
          <div>
            <h1 style={{ fontFamily: "var(--font-display)" }}>{user.username}</h1>
            <p style={{ color: "var(--text-muted)" }}>
              {user.firstName} {user.lastName} · {user.email}
            </p>
            {user.biography && <p style={{ marginTop: "0.35rem" }}>{user.biography}</p>}
          </div>
        </div>

        <button type="button" className="btn btn-ghost" onClick={onToggleEdit}>
          {editing ? <X size={16} /> : <Pencil size={16} />}
          <span>{editing ? "Cancel" : "Edit Profile"}</span>
        </button>
      </div>

      {editing && (
        <ProfileEditForm
          user={user}
          isSubmitting={isSaving}
          onSave={onSaveProfile}
          onError={onError}
        />
      )}
    </section>
  );
}