import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  CheckCircle2,
  CircleDot,
  MailCheck,
  Search,
  Users,
} from "lucide-react";
import {
  useCurrentUser,
  useStaffAdminData,
  useToggleMessageReadMutation,
} from "../hooks/useHotelQueries";

type DashboardTab = "messages" | "reservations" | "clients";

export const Route = createFileRoute("/authorized")({
  component: AuthorizedDashboardPage,
});

function AuthorizedDashboardPage() {
  const navigate = useNavigate();
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const isAuthorized = Boolean(user?.isActive && (user?.isAdmin || user?.isStaff));

  const [tab, setTab] = useState<DashboardTab>("messages");
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageFilter, setMessageFilter] = useState<"all" | "unread" | "read">("all");

  const { usersQuery, reservationsQuery, messagesQuery, unreadQuery } =
    useStaffAdminData(isAuthorized);
  const toggleReadMutation = useToggleMessageReadMutation();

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

  const clients = usersQuery.data ?? [];
  const reservations = reservationsQuery.data ?? [];
  const messages = messagesQuery.data ?? [];
  const unreadCount =
    unreadQuery.data ?? messages.filter((m) => !m.isRead).length;

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredMessages = messages.filter((msg) => {
    if (messageFilter === "unread" && msg.isRead) return false;
    if (messageFilter === "read" && !msg.isRead) return false;
    if (!normalizedSearch) return true;
    const sender =
      typeof msg.userId === "object"
        ? `${msg.userId?.username ?? ""} ${msg.userId?.email ?? ""}`
        : String(msg.userId ?? "");
    return (
      msg.content.toLowerCase().includes(normalizedSearch) ||
      sender.toLowerCase().includes(normalizedSearch)
    );
  });

  const filteredReservations = reservations.filter((res) => {
    if (!normalizedSearch) return true;
    const guest =
      typeof res.userId === "object"
        ? `${res.userId.username} ${res.userId.email}`
        : String(res.userId);
    const room =
      typeof res.roomId === "object"
        ? `${res.roomId.roomNumber} ${res.roomId.bedType}`
        : String(res.roomId);
    return (
      guest.toLowerCase().includes(normalizedSearch) ||
      room.toLowerCase().includes(normalizedSearch)
    );
  });

  const filteredClients = clients.filter((client) => {
    if (!normalizedSearch) return true;
    const fullName = `${client.firstName ?? ""} ${client.lastName ?? ""}`;
    return (
      client.username.toLowerCase().includes(normalizedSearch) ||
      client.email.toLowerCase().includes(normalizedSearch) ||
      fullName.toLowerCase().includes(normalizedSearch)
    );
  });

  const toggleSelection = (id: string) => {
    setSelectedMessageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSingleMessage = async (id: string) => {
    await toggleReadMutation.mutateAsync([id]);
    setSelectedMessageIds((prev) => prev.filter((item) => item !== id));
  };

  const handleApplyBulkReadStatus = async () => {
    if (selectedMessageIds.length === 0) return;
    await toggleReadMutation.mutateAsync(selectedMessageIds);
    setSelectedMessageIds([]);
  };

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {/* Overview Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
          gap: "1rem",
        }}
      >
        <div
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "1rem",
          }}
        >
          <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Unread Messages
          </span>
          <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--accent)" }}>
            {unreadCount}
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "1rem",
          }}
        >
          <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Total Reservations
          </span>
          <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>
            {reservations.length}
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "1rem",
          }}
        >
          <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Registered Clients
          </span>
          <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>
            {clients.length}
          </div>
        </div>
      </div>

      {/* Sidebar + Content */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        <nav
          aria-label="Dashboard sections"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "1rem",
            display: "grid",
            gap: "0.5rem",
          }}
        >
          <button
            type="button"
            className={`btn ${tab === "messages" ? "btn-primary" : "btn-ghost"}`}
            style={{ justifyContent: "space-between" }}
            onClick={() => setTab("messages")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <MailCheck size={16} />
              Messages
            </span>
            <span>{messages.length}</span>
          </button>

          <button
            type="button"
            className={`btn ${tab === "reservations" ? "btn-primary" : "btn-ghost"}`}
            style={{ justifyContent: "space-between" }}
            onClick={() => setTab("reservations")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <CalendarDays size={16} />
              Reservations
            </span>
            <span>{reservations.length}</span>
          </button>

          <button
            type="button"
            className={`btn ${tab === "clients" ? "btn-primary" : "btn-ghost"}`}
            style={{ justifyContent: "space-between" }}
            onClick={() => setTab("clients")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <Users size={16} />
              Clients
            </span>
            <span>{clients.length}</span>
          </button>
        </nav>

        <section
          style={{
            gridColumn: "span 3",
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "1.5rem",
            display: "grid",
            gap: "1.25rem",
          }}
        >
          {/* Search Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                flex: "1 1 16rem",
              }}
            >
              <Search size={18} color="var(--text-muted)" />
              <input
                type="search"
                placeholder={`Filter ${tab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={`Filter ${tab}`}
                style={{
                  width: "100%",
                  padding: "0.6rem 0.8rem",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  background: "rgba(8, 13, 20, 0.75)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            {tab === "messages" && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                {(["all", "unread", "read"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`btn ${messageFilter === status ? "btn-primary" : "btn-ghost"}`}
                    onClick={() => setMessageFilter(status)}
                  >
                    {status[0].toUpperCase() + status.slice(1)}
                  </button>
                ))}

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={
                    selectedMessageIds.length === 0 || toggleReadMutation.isPending
                  }
                  onClick={handleApplyBulkReadStatus}
                >
                  {toggleReadMutation.isPending
                    ? "Updating..."
                    : `Toggle Selected (${selectedMessageIds.length})`}
                </button>
              </div>
            )}
          </div>

          {/* MESSAGES TAB */}
          {tab === "messages" && (
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {messagesQuery.isLoading ? (
                <p style={{ color: "var(--text-muted)" }}>Loading messages...</p>
              ) : filteredMessages.length === 0 ? (
                <p style={{ color: "var(--text-muted)" }}>No messages match your filter.</p>
              ) : (
                filteredMessages.map((msg) => {
                  const senderObj = typeof msg.userId === "object" ? msg.userId : null;
                  const senderLabel = senderObj
                    ? `${senderObj.username} (${senderObj.email})`
                    : "Guest Visitor";

                  return (
                    <article
                      key={msg._id}
                      style={{
                        padding: "1rem",
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--border)",
                        background: msg.isRead
                          ? "rgba(34, 197, 94, 0.08)"
                          : "rgba(239, 68, 68, 0.12)",
                        display: "grid",
                        gap: "0.5rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "0.75rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <label
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedMessageIds.includes(msg._id)}
                            onChange={() => toggleSelection(msg._id)}
                          />
                          <span>{senderLabel}</span>
                        </label>

                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.3rem",
                              fontSize: "0.85rem",
                              color: msg.isRead ? "#86efac" : "#fca5a5",
                            }}
                          >
                            {msg.isRead ? (
                              <CheckCircle2 size={15} />
                            ) : (
                              <CircleDot size={15} />
                            )}
                            {msg.isRead ? "Read" : "Unread"}
                          </span>

                          <button
                            type="button"
                            className="btn btn-ghost"
                            disabled={toggleReadMutation.isPending}
                            onClick={() => handleToggleSingleMessage(msg._id)}
                          >
                            Mark {msg.isRead ? "Unread" : "Read"}
                          </button>
                        </div>
                      </div>

                      <p style={{ color: "var(--text-primary)" }}>{msg.content}</p>
                    </article>
                  );
                })
              )}
            </div>
          )}

          {/* RESERVATIONS TAB */}
          {tab === "reservations" && (
            <div style={{ overflowX: "auto" }}>
              {reservationsQuery.isLoading ? (
                <p style={{ color: "var(--text-muted)" }}>Loading reservations...</p>
              ) : filteredReservations.length === 0 ? (
                <p style={{ color: "var(--text-muted)" }}>No reservations found.</p>
              ) : (
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                  }}
                >
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border)" }}>
                      <th style={{ padding: "0.65rem" }}>Room</th>
                      <th style={{ padding: "0.65rem" }}>Guest</th>
                      <th style={{ padding: "0.65rem" }}>Arrival</th>
                      <th style={{ padding: "0.65rem" }}>Departure</th>
                      <th style={{ padding: "0.65rem" }}>Nights</th>
                      <th style={{ padding: "0.65rem" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReservations.map((res) => {
                      const guest =
                        typeof res.userId === "object"
                          ? res.userId.username
                          : String(res.userId);
                      const roomObj =
                        typeof res.roomId === "object" ? res.roomId : null;
                      const roomText = roomObj
                        ? `${roomObj.roomNumber} · ${roomObj.bedType}`
                        : String(res.roomId);
                      const total = res.totalPrice ?? res.price ?? 0;

                      return (
                        <tr
                          key={res._id}
                          style={{ borderBottom: "1px solid var(--border)" }}
                        >
                          <td style={{ padding: "0.65rem" }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.6rem",
                              }}
                            >
                              {roomObj?.image?.[0] && (
                                <img
                                  src={roomObj.image[0]}
                                  alt={roomText}
                                  width={44}
                                  height={32}
                                  style={{
                                    borderRadius: "0.35rem",
                                    objectFit: "cover",
                                  }}
                                />
                              )}
                              <span>{roomText}</span>
                            </div>
                          </td>
                          <td style={{ padding: "0.65rem" }}>{guest}</td>
                          <td style={{ padding: "0.65rem" }}>
                            {new Date(res.arrival_date).toLocaleDateString()}
                          </td>
                          <td style={{ padding: "0.65rem" }}>
                            {new Date(res.departure_date).toLocaleDateString()}
                          </td>
                          <td style={{ padding: "0.65rem" }}>{res.night ?? "—"}</td>
                          <td style={{ padding: "0.65rem", fontWeight: 700 }}>
                            ${total}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* CLIENTS TAB */}
          {tab === "clients" && (
            <div style={{ overflowX: "auto" }}>
              {usersQuery.isLoading ? (
                <p style={{ color: "var(--text-muted)" }}>Loading clients...</p>
              ) : filteredClients.length === 0 ? (
                <p style={{ color: "var(--text-muted)" }}>No clients found.</p>
              ) : (
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                  }}
                >
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border)" }}>
                      <th style={{ padding: "0.65rem" }}>Client</th>
                      <th style={{ padding: "0.65rem" }}>Full Name</th>
                      <th style={{ padding: "0.65rem" }}>Email</th>
                      <th style={{ padding: "0.65rem" }}>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClients.map((client) => (
                      <tr
                        key={client._id}
                        style={{ borderBottom: "1px solid var(--border)" }}
                      >
                        <td style={{ padding: "0.65rem" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.6rem",
                            }}
                          >
                            {client.image && (
                              <img
                                src={client.image}
                                alt={client.username}
                                width={34}
                                height={34}
                                style={{
                                  borderRadius: "50%",
                                  objectFit: "cover",
                                }}
                              />
                            )}
                            <strong>{client.username}</strong>
                          </div>
                        </td>
                        <td style={{ padding: "0.65rem" }}>
                          {[client.firstName, client.lastName]
                            .filter(Boolean)
                            .join(" ") || "—"}
                        </td>
                        <td style={{ padding: "0.65rem" }}>{client.email}</td>
                        <td style={{ padding: "0.65rem" }}>
                          {client.isAdmin
                            ? "Admin"
                            : client.isStaff
                              ? "Staff"
                              : "Guest"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}