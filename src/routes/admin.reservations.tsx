import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { z } from "zod";

import {
  AdminError,
  AdminShell,
  StatusBadge,
  type ReservationStatus,
} from "@/components/admin/admin-ui";
import { formatSlot } from "@/lib/reservation";
import { getAdminSession } from "@/server/admin-auth";
import { getAdminReservations, updateReservationStatus } from "@/server/admin-reservations";

// The filters live in the web address, e.g. /admin/reservations?status=pending&search=anna
// That way the Back button, refresh and bookmarks all keep working.
// ".catch(undefined)" means: if someone types a bad value in the address, ignore it.
const searchSchema = z.object({
  search: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(["pending", "confirmed", "cancelled", "rejected"]).optional().catch(undefined),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .catch(undefined),
});

export const Route = createFileRoute("/admin/reservations")({
  // 1. The server checks the admin cookie.
  beforeLoad: async () => {
    const session = await getAdminSession();

    if (!session.loggedIn) {
      throw redirect({ to: "/admin/login" });
    }
  },
  validateSearch: (search) => searchSchema.parse(search),
  // 2. When a filter changes, the loader runs again with the new filters.
  loaderDeps: ({ search }) => ({
    search: search.search,
    status: search.status,
    date: search.date,
  }),
  loader: ({ deps }) => getAdminReservations({ data: deps }),
  head: () => ({
    meta: [{ title: "Reservations | SAVOR Admin" }],
  }),
  component: AdminReservationsPage,
  errorComponent: AdminError,
});

type ReservationRow = Awaited<ReturnType<typeof getAdminReservations>>[number];

const statusFilters: { label: string; value: ReservationStatus | undefined }[] = [
  { label: "All", value: undefined },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Rejected", value: "rejected" },
];

// "2026-12-10" -> "Thu, Dec 10, 2026"
function formatDate(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return isoDate;

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatTime(time: string) {
  return /^\d{1,2}:\d{2}$/.test(time) ? formatSlot(time) : time;
}

function AdminReservationsPage() {
  const reservations = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Always read the latest copy of the selected row from the list.
  const selected = reservations.find((reservation) => reservation.id === selectedId) ?? null;
  const hasFilters = Boolean(search.search || search.status || search.date);

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const searchText = String(formData.get("search") ?? "").trim();
    const date = String(formData.get("date") ?? "");

    void navigate({
      search: (previous) => ({
        ...previous,
        search: searchText || undefined,
        date: date || undefined,
      }),
    });
  }

  function handleStatusFilter(status: ReservationStatus | undefined) {
    void navigate({ search: (previous) => ({ ...previous, status }) });
  }

  function clearFilters() {
    void navigate({ search: {} });
  }

  async function changeStatus(reservation: ReservationRow, status: ReservationStatus) {
    if (status === "cancelled" || status === "rejected") {
      const word = status === "cancelled" ? "Cancel" : "Reject";

      if (!window.confirm(`${word} the reservation for ${reservation.name}?`)) return;
    }

    setUpdatingId(reservation.id);
    setActionError("");

    try {
      await updateReservationStatus({ data: { id: reservation.id, status } });
      // Ask the server for fresh data so the table and badge update.
      await router.invalidate();
    } catch (error) {
      console.error("Update reservation error:", error);
      setActionError(
        "Could not update that reservation. Please try again. If it keeps happening, log in again.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <AdminShell
      active="reservations"
      title="Reservations"
      subtitle="Search, review and manage customer bookings."
    >
      <div className="p-6 md:p-10">
        {/* Filters */}
        <section className="rounded-xl border border-white/10 bg-[#1b1b1b] p-5">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {statusFilters.map((filter) => {
              const isActive = search.status === filter.value;

              return (
                <button
                  key={filter.label}
                  type="button"
                  onClick={() => handleStatusFilter(filter.value)}
                  aria-pressed={isActive}
                  className={`rounded-full px-4 py-1.5 text-sm transition ${
                    isActive
                      ? "bg-amber-500 font-medium text-black"
                      : "border border-white/15 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {/* "key" resets the form when the filters are cleared or changed by Back/Forward */}
          <form
            key={`${search.search ?? ""}|${search.date ?? ""}`}
            onSubmit={handleFilterSubmit}
            className="mt-4 flex flex-wrap items-end gap-3"
          >
            <label className="min-w-[220px] flex-1">
              <span className="mb-1 block text-xs text-gray-400">Customer name or email</span>
              <input
                name="search"
                type="text"
                maxLength={100}
                defaultValue={search.search ?? ""}
                placeholder="Search..."
                className="w-full rounded-lg border border-white/15 bg-[#111111] px-4 py-2 text-sm text-white placeholder:text-gray-600 focus:border-amber-400 focus:outline-none"
              />
            </label>

            <label>
              <span className="mb-1 block text-xs text-gray-400">Reservation date</span>
              <input
                name="date"
                type="date"
                defaultValue={search.date ?? ""}
                className="rounded-lg border border-white/15 bg-[#111111] px-4 py-2 text-sm text-white [color-scheme:dark] focus:border-amber-400 focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-medium text-black transition hover:bg-amber-400"
            >
              Search
            </button>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-white/15 px-5 py-2 text-sm text-gray-300 transition hover:bg-white/10"
              >
                Clear filters
              </button>
            )}
          </form>
        </section>

        {actionError && (
          <p
            role="alert"
            className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {actionError}
          </p>
        )}

        {/* Table */}
        <section className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#1b1b1b]">
          <div className="border-b border-white/10 px-6 py-4 text-sm text-gray-400">
            {reservations.length} {reservations.length === 1 ? "reservation" : "reservations"}
            {hasFilters ? " match your filters" : " in total"}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="px-4 py-4">Customer</th>
                  <th className="px-4 py-4">Date &amp; Time</th>
                  <th className="px-4 py-4">Guests</th>
                  <th className="px-4 py-4">Requests</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {reservations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      {hasFilters
                        ? "No reservations match these filters."
                        : "No reservations yet. New bookings will appear here."}
                    </td>
                  </tr>
                ) : (
                  reservations.map((reservation) => (
                    <tr key={reservation.id} className="border-t border-white/5 align-top">
                      <td className="px-4 py-4">
                        <p className="font-medium">{reservation.name}</p>
                        <p className="break-all text-xs text-gray-500">{reservation.email}</p>
                        <p className="text-xs text-gray-500">{reservation.phone}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-gray-300">
                        <p>{formatDate(reservation.date)}</p>
                        <p className="text-xs text-gray-500">{formatTime(reservation.time)}</p>
                      </td>
                      <td className="px-4 py-4 text-gray-300">{reservation.guests}</td>
                      <td className="max-w-[160px] px-4 py-4 text-gray-400">
                        <p className="truncate" title={reservation.requests}>
                          {reservation.requests || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={reservation.status} />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex min-w-[170px] flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedId(reservation.id)}
                            className="rounded-md border border-white/15 px-3 py-1 text-xs text-gray-300 transition hover:bg-white/10"
                          >
                            View
                          </button>
                          <StatusButtons
                            reservation={reservation}
                            busy={updatingId === reservation.id}
                            onChange={changeStatus}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {selected && (
        <ReservationDetails
          reservation={selected}
          busy={updatingId === selected.id}
          onChange={changeStatus}
          onClose={() => setSelectedId(null)}
        />
      )}
    </AdminShell>
  );
}

// Confirm / Cancel / Reject buttons. A button is hidden when the reservation already has that status.
function StatusButtons({
  reservation,
  busy,
  onChange,
}: {
  reservation: ReservationRow;
  busy: boolean;
  onChange: (reservation: ReservationRow, status: ReservationStatus) => void;
}) {
  const base =
    "rounded-md px-3 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <>
      {reservation.status !== "confirmed" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onChange(reservation, "confirmed")}
          className={`${base} bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25`}
        >
          Confirm
        </button>
      )}
      {reservation.status !== "cancelled" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onChange(reservation, "cancelled")}
          className={`${base} bg-gray-500/20 text-gray-300 hover:bg-gray-500/30`}
        >
          Cancel
        </button>
      )}
      {reservation.status !== "rejected" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onChange(reservation, "rejected")}
          className={`${base} bg-red-500/15 text-red-300 hover:bg-red-500/25`}
        >
          Reject
        </button>
      )}
    </>
  );
}

// Pop-up with every detail of one reservation.
function ReservationDetails({
  reservation,
  busy,
  onChange,
  onClose,
}: {
  reservation: ReservationRow;
  busy: boolean;
  onChange: (reservation: ReservationRow, status: ReservationStatus) => void;
  onClose: () => void;
}) {
  // Close with the Escape key.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const details = [
    { label: "Email", value: reservation.email },
    { label: "Phone", value: reservation.phone },
    { label: "Date", value: formatDate(reservation.date) },
    { label: "Time", value: formatTime(reservation.time) },
    { label: "Guests", value: reservation.guests },
    { label: "Booked on", value: new Date(reservation.createdAt).toLocaleString() },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Reservation for ${reservation.name}`}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-white/10 bg-[#1b1b1b] p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">{reservation.name}</h2>
            <div className="mt-2">
              <StatusBadge status={reservation.status} />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md px-2 py-1 text-xl leading-none text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-x-4 gap-y-3 text-sm">
          {details.map((item) => (
            <div key={item.label} className="contents">
              <dt className="text-gray-500">{item.label}</dt>
              <dd className="col-span-2 break-words text-gray-200">{item.value}</dd>
            </div>
          ))}

          <dt className="text-gray-500">Special requests</dt>
          <dd className="col-span-2 whitespace-pre-wrap break-words text-gray-200">
            {reservation.requests || "None"}
          </dd>
        </dl>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
          <StatusButtons reservation={reservation} busy={busy} onChange={onChange} />
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-md border border-white/15 px-3 py-1 text-xs text-gray-300 transition hover:bg-white/10"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
