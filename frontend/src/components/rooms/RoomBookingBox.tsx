import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Calendar, DollarSign } from "lucide-react";
import { calculateStayNights, toDateInputValue } from "../../lib/date";

interface RoomBookingBoxProps {
  roomNumber: string;
  pricePerNight: number;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  onBook: (payload: {
    arrivalDate: string;
    departureDate: string;
    nights: number;
    totalPrice: number;
  }) => Promise<void>;
}

export function RoomBookingBox({
  roomNumber,
  pricePerNight,
  isAuthenticated,
  isSubmitting,
  onBook,
}: RoomBookingBoxProps) {
  const todayStr = toDateInputValue(new Date());
  const defaultDeparture = new Date();
  defaultDeparture.setDate(defaultDeparture.getDate() + 7);
  const nextWeekStr = toDateInputValue(defaultDeparture);

  const [arrivalDate, setArrivalDate] = useState(todayStr);
  const [departureDate, setDepartureDate] = useState(nextWeekStr);

  const nights = calculateStayNights(arrivalDate, departureDate);
  const totalPrice = nights * pricePerNight;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onBook({ arrivalDate, departureDate, nights, totalPrice });
  };

  return (
    <section
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        padding: "1.5rem",
      }}
    >
      <h2
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "1rem",
        }}
      >
        <Calendar size={20} />
        <span>Book Your Stay</span>
      </h2>

      {!isAuthenticated ? (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          <p style={{ color: "var(--text-muted)" }}>
            Please sign in to make a reservation for Room {roomNumber}.
          </p>
          <Link
            to="/login"
            className="btn btn-primary"
            style={{ textDecoration: "none" }}
          >
            Sign In to Reserve
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
          <div className="field">
            <label htmlFor="arrival-date">Arrival Date</label>
            <input
              id="arrival-date"
              type="date"
              min={todayStr}
              value={arrivalDate}
              onChange={(e) => setArrivalDate(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="departure-date">Departure Date</label>
            <input
              id="departure-date"
              type="date"
              min={arrivalDate}
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              required
            />
          </div>

          <div
            style={{
              padding: "0.9rem",
              borderRadius: "var(--radius-sm)",
              background: "rgba(8, 13, 20, 0.55)",
              border: "1px solid var(--border)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>
              {nights} {nights === 1 ? "night" : "nights"}
            </span>
            <strong
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.2rem",
              }}
            >
              <DollarSign size={16} />
              {totalPrice}
            </strong>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting || nights <= 0}
          >
            {isSubmitting ? "Creating reservation..." : "Continue to Payment"}
          </button>
        </form>
      )}
    </section>
  );
}