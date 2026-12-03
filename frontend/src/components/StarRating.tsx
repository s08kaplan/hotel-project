import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  readOnly?: boolean;
  onChange?: (nextValue: number) => void;
}

export function StarRating({
  value,
  readOnly = true,
  onChange,
}: StarRatingProps) {
  const rounded = Math.round(value || 0);

  return (
    <div
      role={readOnly ? "img" : "radiogroup"}
      aria-label={`Rating: ${value.toFixed(1)} out of 5`}
      style={{ display: "inline-flex", alignItems: "center", gap: "0.2rem" }}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= rounded;
        if (readOnly) {
          return (
            <Star
              key={star}
              size={16}
              fill={active ? "#facc15" : "none"}
              color={active ? "#facc15" : "var(--text-muted)"}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              padding: "0.1rem",
              display: "inline-flex",
            }}
          >
            <Star
              size={20}
              fill={active ? "#facc15" : "none"}
              color={active ? "#facc15" : "var(--text-muted)"}
            />
          </button>
        );
      })}
    </div>
  );
}