import { useId, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BedDouble,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageSquareDot,
  Search,
  UserCheck,
  UserCircle2,
  X,
} from "lucide-react";
import {
  useCurrentUser,
  useLogoutMutation,
  useStaffAdminData,
} from "../hooks/useHotelQueries";

const NAV_LINKS = [
  { name: "Home", to: "/" as const },
  { name: "Rooms", to: "/rooms" as const, search: { bedType: undefined } },
  { name: "About", to: "/about" as const },
  { name: "Contact", to: "/contact" as const },
];

export function Navbar() {
  const navigate = useNavigate();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const accountPopoverId = useId();

  const { data: user } = useCurrentUser();
  const logoutMutation = useLogoutMutation();
  const isStaffOrAdmin = Boolean(user?.isActive && (user?.isAdmin || user?.isStaff));
  const { unreadQuery } = useStaffAdminData(isStaffOrAdmin);

  const [searchTerm, setSearchTerm] = useState("");

  const unreadCount = unreadQuery.data ?? 0;

  const openDrawer = () => {
    drawerRef.current?.showModal();
  };

  const closeDrawer = () => {
    drawerRef.current?.close();
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate({
      to: "/rooms",
      search: { bedType: trimmed || undefined },
    });
  };

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    navigate({ to: "/login" });
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Left: Drawer Trigger + Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={openDrawer}
            aria-label="Open navigation drawer"
          >
            <Menu size={18} />
          </button>

          <Link
            to="/"
            style={{
              textDecoration: "none",
              color: "var(--text-primary)",
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "1.25rem",
              letterSpacing: "-0.02em",
            }}
          >
            PyScript Hotel
          </Link>
        </div>

        {/* Center: Primary Links + Room Type Search */}
        <nav aria-label="Primary navigation" className="nav-links">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.name}
              to={item.to}
              search={"search" in item ? item.search : undefined}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search rooms by bed or room type"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
          }}
        >
          <input
            type="search"
            placeholder="Room type (King, Single...)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search room type"
            style={{
              padding: "0.45rem 0.7rem",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
              background: "rgba(8, 13, 20, 0.75)",
              color: "var(--text-primary)",
              fontSize: "0.875rem",
              minWidth: "11rem",
            }}
          />
          <button
            type="submit"
            className="btn btn-ghost"
            aria-label="Search rooms"
            style={{ padding: "0.45rem 0.65rem" }}
          >
            <Search size={16} />
          </button>
        </form>

        {/* Right: Staff/Admin Shortcuts + Account Popover */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {isStaffOrAdmin && (
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate({ to: "/authorized" })}
                title="Staff & Admin Dashboard"
                aria-label="Open staff and admin dashboard"
              >
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate({ to: "/authorized" })}
                title={`${unreadCount} unread messages`}
                aria-label={`${unreadCount} unread messages`}
              >
                <MessageSquareDot size={16} color={unreadCount > 0 ? "#fca5a5" : "currentColor"} />
                <span>{unreadCount}</span>
              </button>
            </>
          )}

          <button
            type="button"
            className="btn btn-ghost"
            popoverTarget={accountPopoverId}
            aria-label="Account menu"
            style={{ padding: "0.4rem 0.7rem" }}
          >
            {user?.image ? (
              <img
                src={user.image}
                alt={user.username}
                width={28}
                height={28}
                style={{ borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              <UserCircle2 size={20} />
            )}
            <span>{user ? user.username : "Account"}</span>
          </button>

          <div
            id={accountPopoverId}
            popover="auto"
            style={{ minWidth: "12rem" }}
          >
            <div style={{ display: "grid", gap: "0.35rem" }}>
              {user ? (
                <>
                  <Link
                    to="/profile"
                    className="btn btn-ghost"
                    style={{ justifyContent: "flex-start", textDecoration: "none" }}
                  >
                    <UserCheck size={15} />
                    <span>Profile</span>
                  </Link>
                  {isStaffOrAdmin && (
                    <Link
                      to="/upload"
                      className="btn btn-ghost"
                      style={{ justifyContent: "flex-start", textDecoration: "none" }}
                    >
                      <BedDouble size={15} />
                      <span>Add Room</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                    style={{ justifyContent: "flex-start" }}
                  >
                    <LogOut size={15} />
                    <span>{logoutMutation.isPending ? "Signing out..." : "Log out"}</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn btn-primary"
                    style={{ justifyContent: "flex-start", textDecoration: "none" }}
                  >
                    <LogIn size={15} />
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn-ghost"
                    style={{ justifyContent: "flex-start", textDecoration: "none" }}
                  >
                    <span>Register</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Native <dialog> Navigation Drawer */}
      <dialog
        ref={drawerRef}
        className="app-dialog"
        aria-label="Mobile and sidebar navigation"
        style={{ margin: "0 auto 0 0", height: "100dvh", maxHeight: "100dvh", borderRadius: 0 }}
      >
        <div style={{ display: "grid", gap: "1.25rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem" }}>
              PyScript Hotel
            </strong>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={closeDrawer}
              aria-label="Close navigation drawer"
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: "grid", gap: "0.4rem" }}>
            <Link
              to="/"
              onClick={closeDrawer}
              className="btn btn-ghost"
              style={{ justifyContent: "flex-start", textDecoration: "none" }}
            >
              <span>Home</span>
            </Link>
            <Link
              to="/rooms"
              search={{ bedType: undefined }}
              onClick={closeDrawer}
              className="btn btn-ghost"
              style={{ justifyContent: "flex-start", textDecoration: "none" }}
            >
              <BedDouble size={16} />
              <span>Rooms</span>
            </Link>
            <Link
              to="/about"
              onClick={closeDrawer}
              className="btn btn-ghost"
              style={{ justifyContent: "flex-start", textDecoration: "none" }}
            >
              <Info size={16} />
              <span>About</span>
            </Link>
            <Link
              to="/contact"
              onClick={closeDrawer}
              className="btn btn-ghost"
              style={{ justifyContent: "flex-start", textDecoration: "none" }}
            >
              <Mail size={16} />
              <span>Contact</span>
            </Link>
            <Link
              to="/profile"
              onClick={closeDrawer}
              className="btn btn-ghost"
              style={{ justifyContent: "flex-start", textDecoration: "none" }}
            >
              <UserCircle2 size={16} />
              <span>Profile</span>
            </Link>
            {isStaffOrAdmin && (
              <>
                <Link
                  to="/authorized"
                  onClick={closeDrawer}
                  className="btn btn-ghost"
                  style={{ justifyContent: "flex-start", textDecoration: "none" }}
                >
                  <LayoutDashboard size={16} />
                  <span>Dashboard ({unreadCount} unread)</span>
                </Link>
                <Link
                  to="/upload"
                  onClick={closeDrawer}
                  className="btn btn-ghost"
                  style={{ justifyContent: "flex-start", textDecoration: "none" }}
                >
                  <BedDouble size={16} />
                  <span>Add Room</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}