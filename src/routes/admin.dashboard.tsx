import { createFileRoute, Link, redirect } from "@tanstack/react-router";

import { AdminError, AdminShell, StatusBadge } from "@/components/admin/admin-ui";
import { getAdminSession } from "@/server/admin-auth";
import { getDashboardData } from "@/server/admin-dashboard";

export const Route = createFileRoute("/admin/dashboard")({
  // Runs before the page shows. The server checks the cookie, not React.
  beforeLoad: async () => {
    const session = await getAdminSession();

    if (!session.loggedIn) {
      throw redirect({ to: "/admin/login" });
    }
  },
  // Runs after beforeLoad. Loads the real numbers from Neon.
  loader: () => getDashboardData(),
  head: () => ({
    meta: [{ title: "Admin Dashboard | SAVOR" }],
  }),
  component: AdminDashboard,
  errorComponent: AdminError,
});

function AdminDashboard() {
  const { stats: counts, recent } = Route.useLoaderData();

  const stats = [
    {
      title: "Total Reservations",
      value: counts.total,
      description: "All customer bookings",
      icon: "▦",
    },
    {
      title: "Pending",
      value: counts.pending,
      description: "Awaiting confirmation",
      icon: "◷",
    },
    {
      title: "Confirmed",
      value: counts.confirmed,
      description: "Confirmed bookings",
      icon: "✓",
    },
    {
      title: "Cancelled / Rejected",
      value: counts.cancelled + counts.rejected,
      description: `${counts.cancelled} cancelled · ${counts.rejected} rejected`,
      icon: "×",
    },
  ];

  return (
    <AdminShell
      active="dashboard"
      title="Dashboard"
      subtitle="Welcome to the SAVOR administration panel."
    >
      <div className="p-6 md:p-10">
        {/* Page heading */}
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.2em] text-amber-400">Overview</p>
          <h1 className="mt-2 text-3xl font-semibold">Restaurant Overview</h1>
          <p className="mt-2 text-sm text-gray-400">
            Monitor your restaurant reservations and booking activity.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.title} className="rounded-xl border border-white/10 bg-[#1b1b1b] p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">{stat.title}</p>
                <span className="text-xl text-amber-400">{stat.icon}</span>
              </div>

              <p className="mt-5 text-3xl font-semibold">{stat.value}</p>

              <p className="mt-2 text-xs text-gray-500">{stat.description}</p>
            </div>
          ))}
        </div>

        {/* Recent reservations */}
        <section className="mt-10 overflow-hidden rounded-xl border border-white/10 bg-[#1b1b1b]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-6">
            <div>
              <h2 className="text-lg font-semibold">Recent Reservations</h2>
              <p className="mt-1 text-sm text-gray-400">Your 5 newest customer bookings.</p>
            </div>

            <Link
              to="/admin/reservations"
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-black transition hover:bg-amber-400"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Time</th>
                  <th className="px-6 py-4">Guests</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      No reservations yet. New bookings will appear here.
                    </td>
                  </tr>
                ) : (
                  recent.map((reservation) => (
                    <tr key={reservation.id} className="border-t border-white/5">
                      <td className="px-6 py-4">
                        <p className="font-medium">{reservation.name}</p>
                        <p className="text-xs text-gray-500">{reservation.email}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-300">{reservation.date}</td>
                      <td className="px-6 py-4 text-gray-300">{reservation.time}</td>
                      <td className="px-6 py-4 text-gray-300">{reservation.guests}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={reservation.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
