import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { UploadCloud } from "lucide-react";
import { apiRequest } from "../lib/api";
import { hotelKeys, useCurrentUser } from "../hooks/useHotelQueries";
import type { ApiResponse, Room } from "../types/hotel";
import { ErrorModal } from "../components/ErrorModal";

const createRoomSchema = z.object({
  roomNumber: z.string().trim().min(1, "Room number is required"),
  bedType: z.string().trim().min(2, "Room / bed type is required"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  imageUrl: z.string().trim().url("Enter a valid image URL"),
});

type CreateRoomForm = z.input<typeof createRoomSchema>;

export const Route = createFileRoute("/upload")({
  component: UploadRoomPage,
});

function UploadRoomPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: user, isLoading: userLoading } = useCurrentUser();

  const isAuthorized = Boolean(user?.isActive && (user?.isAdmin || user?.isStaff));

  const [form, setForm] = useState<CreateRoomForm>({
    roomNumber: "",
    bedType: "Single Room",
    price: "",
    description: "",
    imageUrl: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CreateRoomForm, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const createRoomMutation = useMutation({
    mutationFn: (payload: {
      roomNumber: string;
      bedType: string;
      price: number;
      description: string;
      image: string[];
    }) =>
      apiRequest<ApiResponse<Room>>("/rooms", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hotelKeys.rooms() });
    },
  });

  useEffect(() => {
    if (userLoading) return;
    if (!user || !user.isActive) {
      navigate({ to: "/login", replace: true });
    } else if (!user.isAdmin && !user.isStaff) {
      navigate({ to: "/unauthorized", replace: true });
    }
  }, [user, userLoading, navigate]);

  if (userLoading || !isAuthorized) {
    return <p style={{ paddingBlock: "2rem" }}>Checking permissions...</p>;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setServerError(null);

    const parsed = createRoomSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof CreateRoomForm, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof CreateRoomForm | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    try {
      await createRoomMutation.mutateAsync({
        roomNumber: parsed.data.roomNumber,
        bedType: parsed.data.bedType,
        price: parsed.data.price,
        description: parsed.data.description,
        image: [parsed.data.imageUrl],
      });

      navigate({ to: "/rooms", search: { bedType: undefined } });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Could not create room.");
    }
  };

  return (
    <section
      style={{
        maxWidth: "34rem",
        margin: "2rem auto",
        padding: "1.75rem",
        borderRadius: "var(--radius-md)",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
      }}
    >
      <ErrorModal message={serverError} onClose={() => setServerError(null)} />

      <h1 style={{ fontFamily: "var(--font-display)", marginBottom: "1.25rem" }}>
        Add New Room
      </h1>

      <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "1rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div className="field">
            <label htmlFor="room-number">Room Number</label>
            <input
              id="room-number"
              placeholder="e.g. A8"
              value={form.roomNumber}
              onChange={(e) => setForm((f) => ({ ...f, roomNumber: e.target.value }))}
            />
            {errors.roomNumber && <span className="field-error">{errors.roomNumber}</span>}
          </div>

          <div className="field">
            <label htmlFor="room-price">Price per Night ($)</label>
            <input
              id="room-price"
              type="number"
              min={1}
              value={String(form.price)}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            />
            {errors.price && <span className="field-error">{errors.price}</span>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="room-bed-type">Room Type</label>
          <select
            id="room-bed-type"
            value={form.bedType}
            onChange={(e) => setForm((f) => ({ ...f, bedType: e.target.value }))}
          >
            <option value="Single Room">Single Room</option>
            <option value="Double Room">Double Room</option>
            <option value="Family Room">Family Room</option>
            <option value="King Room">King Room</option>
          </select>
          {errors.bedType && <span className="field-error">{errors.bedType}</span>}
        </div>

        <div className="field">
          <label htmlFor="room-image">Image URL</label>
          <input
            id="room-image"
            type="url"
            placeholder="https://..."
            value={form.imageUrl}
            onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
          />
          {errors.imageUrl && <span className="field-error">{errors.imageUrl}</span>}
        </div>

        <div className="field">
          <label htmlFor="room-description">Description</label>
          <textarea
            id="room-description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={createRoomMutation.isPending}
        >
          <UploadCloud size={18} />
          <span>{createRoomMutation.isPending ? "Saving Room..." : "Create Room"}</span>
        </button>
      </form>
    </section>
  );
}