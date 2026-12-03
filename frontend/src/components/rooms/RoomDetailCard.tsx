import type { Room } from "../../types/hotel";
import { formatShortDate } from "../../lib/date";
import { StarRating } from "../StarRating";
import { SharePopover } from "../SharePopover";

interface BookedRange {
  start: string;
  end: string;
}

interface RoomDetailCardProps {
  room: Room;
  canRate: boolean;
  bookedRanges: BookedRange[];
  onRate: (value: number) => void;
}

export function RoomDetailCard({
  room,
  canRate,
  bookedRanges,
  onRate,
}: RoomDetailCardProps) {
  return (
    <article
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
      }}
    >
      <img
        src={room.image?.[0] || "/images/backgroundImg-2.jpg"}
        alt={`Room ${room.roomNumber}`}
        style={{ width: "100%", maxHeight: "24rem", objectFit: "cover" }}
      />

      <div style={{ padding: "1.5rem", display: "grid", gap: "0.9rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <span style={{ color: "var(--accent)", fontWeight: 700 }}>
              Room {room.roomNumber}
            </span>
            <h1 style={{ fontFamily: "var(--font-display)" }}>{room.bedType}</h1>
          </div>
          <SharePopover
            roomNumber={String(room.roomNumber)}
            bedType={room.bedType}
          />
        </div>

        <p style={{ color: "var(--text-muted)" }}>{room.description}</p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <strong style={{ fontSize: "1.25rem" }}>${room.price} / night</strong>
          <StarRating
            value={room.averageRating ?? 0}
            readOnly={!canRate}
            onChange={onRate}
          />
        </div>

        {bookedRanges.length > 0 && (
          <div style={{ fontSize: "0.85rem", color: "#fca5a5" }}>
            <strong>Unavailable dates:</strong>{" "}
            {bookedRanges
              .map(
                (b) =>
                  `${formatShortDate(b.start)} – ${formatShortDate(b.end)}`
              )
              .join(", ")}
          </div>
        )}
      </div>
    </article>
  );
}