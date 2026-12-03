import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  useCurrentUser,
  useReservationsQuery,
  useUpdateUserMutation,
} from "../hooks/useHotelQueries";
import type { UpdateProfileInput } from "../lib/schemas";
import { toUserErrorMessage } from "../lib/errors";
import { ErrorModal } from "../components/ErrorModal";
import { ProfileCard } from "../components/profile/ProfileCard";
import { ProfileReservationsList } from "../components/profile/ProfileReservationsList";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const reservationsQuery = useReservationsQuery(user?._id);
  const updateMutation = useUpdateUserMutation();

  const [editing, setEditing] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!userLoading && (!user || !user.isActive)) {
      navigate({ to: "/login", replace: true });
    }
  }, [user, userLoading, navigate]);

  if (userLoading || !user) {
    return (
      <p style={{ textAlign: "center", padding: "3rem" }}>Loading profile...</p>
    );
  }

  const handleSaveProfile = async (data: UpdateProfileInput) => {
    setServerError(null);
    try {
      await updateMutation.mutateAsync({ userId: user._id, data });
      setEditing(false);
    } catch (err) {
      setServerError(toUserErrorMessage(err, "Failed to update profile."));
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gap: "2rem",
        maxWidth: "48rem",
        margin: "1rem auto",
      }}
    >
      <ErrorModal
        message={serverError}
        onClose={() => setServerError(null)}
      />

      <ProfileCard
        user={user}
        editing={editing}
        isSaving={updateMutation.isPending}
        onToggleEdit={() => setEditing((prev) => !prev)}
        onSaveProfile={handleSaveProfile}
        onError={(msg) => setServerError(msg)}
      />

      <ProfileReservationsList
        reservations={reservationsQuery.data ?? []}
        isLoading={reservationsQuery.isLoading}
      />
    </div>
  );
}