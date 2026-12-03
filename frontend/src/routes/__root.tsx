import { useState } from "react";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Navbar } from "../components/Navbar";
import appCss from "../styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: "PyScript Hotel | Modern Hospitality" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  notFoundComponent: NotFoundComponent,
  component: RootComponent,
});

function NotFoundComponent() {
  return (
    <section
      style={{
        maxWidth: "30rem",
        margin: "4rem auto",
        padding: "2rem",
        textAlign: "center",
        borderRadius: "var(--radius-md)",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        display: "grid",
        gap: "1rem",
      }}
    >
      <p style={{ color: "var(--accent)", fontWeight: 700 }}>404</p>
      <h1 style={{ fontFamily: "var(--font-display)" }}>Page Not Found</h1>
      <p style={{ color: "var(--text-muted)" }}>
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <div>
        <Link
          to="/"
          className="btn btn-primary"
          style={{ textDecoration: "none" }}
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}

function RootComponent() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <div className="app-shell">
            <Navbar />
            <main className="container" style={{ paddingBlock: "1.5rem" }}>
              <Outlet />
            </main>
            <footer className="footer">
              <div
                className="container"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1rem",
                }}
              >
                <strong>© {new Date().getFullYear()} PyScript Hotel</strong>
                <span style={{ color: "var(--text-muted)" }}>
                  123 Ocean Drive, Miami Beach, FL
                </span>
              </div>
            </footer>
          </div>
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  );
}