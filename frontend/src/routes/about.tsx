import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  return (
    <article
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        padding: "2rem",
        display: "grid",
        gap: "1.25rem",
        maxWidth: "56rem",
        marginInline: "auto",
      }}
    >
      <header style={{ display: "grid", gap: "0.35rem" }}>
        <h1 style={{ fontFamily: "var(--font-display)" }}>About PyScript Hotel</h1>
        <p style={{ color: "var(--accent)", fontWeight: 600 }}>
          Where Dreams Come True — More Than a Stay, a Lifestyle.
        </p>
      </header>

      <section style={{ display: "grid", gap: "0.5rem" }}>
        <h2>Our Mission</h2>
        <p style={{ color: "var(--text-muted)" }}>
          We are committed to delivering world-class hospitality where technology streamlines every
          step of your stay while warm, personal attention remains at the heart of everything we do.
        </p>
      </section>

      <section style={{ display: "grid", gap: "0.5rem" }}>
        <h2>Our Services</h2>
        <ul style={{ paddingLeft: "1.25rem", display: "grid", gap: "0.5rem", color: "var(--text-muted)" }}>
          <li>
            <strong style={{ color: "var(--text-primary)" }}>Luxurious Rooms &amp; Suites:</strong>{" "}
            Thoughtfully designed layouts, plush bedding, and modern amenities.
          </li>
          <li>
            <strong style={{ color: "var(--text-primary)" }}>World-Class Dining:</strong> Fresh,
            locally sourced dishes and international cuisine prepared by our chefs.
          </li>
          <li>
            <strong style={{ color: "var(--text-primary)" }}>Wellness &amp; Leisure:</strong> Spa
            treatments, heated pools, and fitness facilities for complete relaxation.
          </li>
          <li>
            <strong style={{ color: "var(--text-primary)" }}>Meetings &amp; Events:</strong>{" "}
            Versatile spaces tailored for corporate retreats, celebrations, and gatherings.
          </li>
        </ul>
      </section>
    </article>
  );
}