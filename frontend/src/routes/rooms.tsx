import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { useRoomsQuery } from "../hooks/useHotelQueries";
import { StarRating } from "../components/StarRating";
import { SharePopover } from "../components/SharePopover";
import { Room } from "../types/hotel";

const roomsSearchSchema = z.object({
  bedType: z.string().optional(),
});

export const Route = createFileRoute("/rooms")({
  validateSearch: roomsSearchSchema,
  component: RoomsPage,
});

function RoomsPage() {
  const { bedType } = Route.useSearch();
  const { data: rooms = [], isLoading, isError, error } = useRoomsQuery();

  const filteredRooms = () => {
    if (!bedType) return rooms;
    const needle = bedType.toLowerCase();
    const matches = rooms.filter((r) => r.bedType.toLowerCase().includes(needle));
    return matches.length > 0 ? matches : rooms;
  };

  if (isLoading) {
    return (
      <div className="rooms-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="room-card"
            style={{ height: "22rem", opacity: 0.45, padding: "1rem" }}
          >
            Loading room...
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p style={{ color: "#fca5a5", paddingBlock: "2rem" }}>
        {error instanceof Error ? error.message : "Failed to load rooms."}
      </p>
    );
  }

  return (
    <section>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <h1 style={{ fontFamily: "var(--font-display)" }}>
          {bedType ? `${bedType}s` : "Available Rooms"}
        </h1>

        {bedType && (
          <Link to="/rooms" search={{ bedType: undefined }} className="btn btn-ghost">
            Show All Rooms
          </Link>
        )}
      </div>

      <div className="rooms-grid">
        {rooms.map((room:Room) => (
          <div key={room._id} className="room-card-wrapper">
            <article className="room-card">
              <img
                src={room.image?.[0] || "/images/backgroundImg-2.jpg"}
                alt={`Room ${room.roomNumber} - ${room.bedType}`}
              />

              <div style={{ padding: "1rem", display: "grid", gap: "0.65rem", flex: 1 }}>
                <div className="room-card-header">
                  <div>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        color: "var(--accent)",
                        textTransform: "uppercase",
                      }}
                    >
                      Room {room.roomNumber}
                    </span>
                    <h2 style={{ fontSize: "1.15rem" }}>{room.bedType}</h2>
                  </div>
                  <strong style={{ fontSize: "1.1rem" }}>${room.price} / night</strong>
                </div>

                <p
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.92rem",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {room.description}
                </p>

                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: "0.5rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                  }}
                >
                  <StarRating value={room.averageRating ?? 0} readOnly />
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <SharePopover roomNumber={room.roomNumber} bedType={room.bedType} />
                    <Link
                      to="/room-detail/$roomId"
                      params={{ roomId: room._id }}
                      className="btn btn-primary"
                      style={{ textDecoration: "none" }}
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}