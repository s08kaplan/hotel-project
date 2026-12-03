import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRoomsQuery } from "../hooks/useHotelQueries";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const { data: rooms = [] } = useRoomsQuery();
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = rooms
    .filter((room) => Array.isArray(room.image) && room.image.length > 0)
    .map((room) => ({
      id: room._id,
      src: room.image[0],
      label: `${room.bedType} · Room ${room.roomNumber}`,
    }));

  const totalSlides = slides.length;
  const activeIndex = totalSlides > 0 ? slideIndex % totalSlides : 0;

  useEffect(() => {
    if (paused || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % totalSlides);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [paused, totalSlides]);

  const handlePrev = () => {
    if (totalSlides === 0) return;
    setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    if (totalSlides === 0) return;
    setSlideIndex((prev) => (prev + 1) % totalSlides);
  };

  return (
    <div style={{ display: "grid", gap: "2.5rem" }}>
      <header style={{ textAlign: "center", display: "grid", gap: "0.5rem" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(2rem, 4vw, 3rem)" }}>
          PyScript Hotels Group
        </h1>
        <p style={{ color: "var(--text-muted)" }}>
          Where dreams come true — modern comfort, warm hospitality, and effortless stays.
        </p>
      </header>

      {/* Slider */}
      <section
        aria-label="Featured Rooms"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{
          position: "relative",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          border: "1px solid var(--border)",
          maxHeight: "30rem",
          background: "var(--bg-elevated)",
        }}
      >
        {slides.length > 0 ? (
          <img
            src={slides[activeIndex].src}
            alt={slides[activeIndex].label}
            style={{ width: "100%", height: "30rem", objectFit: "cover", display: "block" }}
          />
        ) : (
          <div style={{ height: "22rem", display: "grid", placeItems: "center" }}>
            <p style={{ color: "var(--text-muted)" }}>Loading featured rooms...</p>
          </div>
        )}

        {slides.length > 0 && (
          <div
            style={{
              position: "absolute",
              left: "1.25rem",
              bottom: "1.25rem",
              padding: "0.5rem 1rem",
              borderRadius: "var(--radius-sm)",
              background: "rgba(8, 13, 20, 0.78)",
              fontWeight: 600,
            }}
          >
            {slides[activeIndex].label}
          </div>
        )}

        {totalSlides > 1 && (
          <>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handlePrev}
              aria-label="Previous slide"
              style={{ position: "absolute", top: "50%", left: "0.75rem", transform: "translateY(-50%)" }}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleNext}
              aria-label="Next slide"
              style={{ position: "absolute", top: "50%", right: "0.75rem", transform: "translateY(-50%)" }}
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </section>

      {/* Quick CTAs */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <Link
          to="/rooms"
          search={{ bedType: undefined }}
          className="btn btn-primary"
          style={{ textDecoration: "none" }}
        >
          <span>Visit Our Rooms</span>
          <ArrowRight size={18} />
        </Link>

        <Link
          to="/rooms"
          search={{ bedType: undefined }}
          className="btn btn-ghost"
          style={{ textDecoration: "none" }}
        >
          <span>Book Now</span>
          <ArrowRight size={18} />
        </Link>
      </div>

      {/* Welcome Editorial */}
      <section
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
          padding: "2rem",
          display: "grid",
          gap: "1rem",
        }}
      >
        <h2 style={{ fontFamily: "var(--font-display)" }}>
          Welcome to PyScript Hotel – Your Gateway to Comfort and Luxury
        </h2>
        <p style={{ color: "var(--text-muted)" }}>
          At PyScript Hotel, every stay is crafted to blend modern elegance with timeless
          hospitality. From thoughtfully appointed rooms and gourmet dining to wellness spaces and
          attentive service, we make every visit feel like home.
        </p>
        <p style={{ color: "var(--text-muted)" }}>
          Whether you are traveling for business, a weekend escape, or a family holiday, our team is
          here around the clock to ensure an unforgettable stay.
        </p>
      </section>
    </div>
  );
}