import { CalendarCheck } from "lucide-react";
import type { Reservation } from "../../types/hotel";
import { formatShortDate } from "../../lib/date";

interface ProfileReservationsListProps {
  reservations: Reservation[];
  isLoading: boolean;
}

export function ProfileReservationsList({
  reservations,
  isLoading,
}: ProfileReservationsListProps) {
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
      <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <CalendarCheck size={20} />
        <span>Your Reservations ({reservations.length})</span>
      </h2>

      {isLoading ? (
        <p style={{ color: "var(--text-muted)" }}>Loading reservations...</p>
      ) : reservations.length === 0 ? (
        <p style={{ color: "var(--text-muted)" }}>You have no reservations yet.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {reservations.map((booking) => {
            const roomObj =
              typeof booking.roomId === "object" ? booking.roomId : null;
            const nights = booking.night ?? 1;
            const amount = booking.totalPrice ?? booking.price ?? 0;

            return (
              <article
                key={booking._id}
                style={{
                  padding: "1rem",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  background: "rgba(8, 13, 20, 0.55)",
                }}
              >
                <strong>
                  {roomObj
                    ? `${roomObj.bedType} (${roomObj.roomNumber})`
                    : "Reserved Room"}
                </strong>
                <p style={{ color: "var(--text-muted)", fontSize: "0.92rem" }}>
                  {formatShortDate(booking.arrival_date)} →{" "}
                  {formatShortDate(booking.departure_date)} · {nights}{" "}
                  {nights === 1 ? "night" : "nights"} · <strong>${amount}</strong>
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}