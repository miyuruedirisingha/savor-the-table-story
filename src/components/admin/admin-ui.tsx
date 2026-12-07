import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { adminLogout } from "@/server/admin-auth";

// ---------------------------------------------------------------------------
// Status badge (used on the dashboard and the reservations page)
// ---------------------------------------------------------------------------

export type ReservationStatus = "pending" | "confirmed" | "cancelled" | "rejected";

const statusStyles: Record<ReservationStatus, string> = {
  pending: "bg-amber-500/15 text-amber-300",
  confirmed: "bg-emerald-500/15 text-emerald-300",
  cancelled: "bg-gray-500/20 text-gray-300",
  rejected: "bg-red-500/15 text-red-300",
};

export function StatusBadge({ status }: { status: ReservationStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Page frame: sidebar + top bar + log out button
// ---------------------------------------------------------------------------

const navItems = [
  { key: "dashboard", label: "Dashboard", icon: "▦", to: "/admin/dashboard" },
  { key: "reservations", label: "Reservations", icon: "▣", to: "/admin/reservations" },
] as const;

type AdminShellProps = {
  active: (typeof navItems)[number]["key"];
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AdminShell({ active, title, subtitle, children }: AdminShellProps) {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await adminLogout();
      await navigate({ to: "/admin/login" });
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      <div className="flex min-h-screen">
        {/* Sidebar (tablet and desktop) */}
        <aside className="hidden w-64 flex-col border-r border-white/10 bg-[#171717] p-6 md:flex">
          <div className="mb-12">
            <h1 className="text-3xl font-semibold tracking-[0.2em] text-amber-400">SAVOR</h1>
            <p className="mt-2 text-xs uppercase tracking-widest text-gray-400">Admin Panel</p>
          </div>

          <nav className="flex-1 space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.key}
                to={item.to as never}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 transition ${
                  item.key === active
                    ? "bg-amber-500/10 text-amber-400"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}

            <a
              href="/"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              <span>⌂</span>
              Customer Website
            </a>
          </nav>

          <div className="border-t border-white/10 pt-5">
            <p className="text-xs text-gray-500">SAVOR Restaurant</p>
            <p className="mt-1 text-xs text-gray-500">Administration Panel</p>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5 md:px-10">
            <div>
              <h2 className="text-2xl font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-gray-400">{subtitle}</p>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="/"
                className="rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/10"
              >
                View Website
              </a>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? "Signing out..." : "Log Out"}
              </button>
            </div>
          </header>

          {/* Navigation for phones (the sidebar is hidden on small screens) */}
          <nav className="flex gap-2 border-b border-white/10 px-6 py-3 md:hidden">
            {navItems.map((item) => (
              <Link
                key={item.key}
                to={item.to as never}
                className={`rounded-lg px-4 py-2 text-sm ${
                  item.key === active ? "bg-amber-500/10 text-amber-400" : "text-gray-400"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {children}
        </main>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Friendly error screen for admin pages
// ---------------------------------------------------------------------------

export function AdminError({ error }: ErrorComponentProps) {
  const router = useRouter();

  // Log the details for the developer, but do not show them on screen.
  console.error("Admin page error:", error);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#111111] p-6 text-white">
      <div className="max-w-md rounded-xl border border-white/10 bg-[#1b1b1b] p-8 text-center">
        <h1 className="text-2xl font-semibold text-amber-400">SAVOR</h1>
        <p className="mt-4 text-lg font-medium">Could not load this page</p>
        <p className="mt-2 text-sm text-gray-400">
          Something went wrong while reading the data. Please try again. If it keeps happening, log
          in again.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => router.invalidate()}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-black transition hover:bg-amber-400"
          >
            Try Again
          </button>
          <a
            href="/admin/login"
            className="rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/10"
          >
            Go to Login
          </a>
        </div>
      </div>
    </div>
  );
}
