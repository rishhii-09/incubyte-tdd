import {
  BarChart3,
  CalendarDays,
  IndianRupee,
  LoaderCircle,
  TicketCheck,
  UsersRound,
  type LucideIcon
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { eventsApi } from "../api/events";
import type { EventRecord } from "../api/types";
import { Notice } from "../components/Notice";
import { EVENT_CATEGORIES } from "../utils/event-categories";
import { formatINR } from "../utils/currency";

const numberFormat = new Intl.NumberFormat("en-IN");

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}

function MetricCard({ label, value, detail, icon: Icon }: MetricCardProps) {
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">{label}</p>
          <p className="mt-3 font-display text-3xl tracking-tight text-emerald-950">{value}</p>
          <p className="mt-1 text-xs text-stone-500">{detail}</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
    </article>
  );
}

export function AnalyticsPage() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    eventsApi
      .list()
      .then((results) => {
        if (active) {
          setEvents(results);
          setError("");
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "Analytics could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(() => {
    const totalCapacity = events.reduce((sum, event) => sum + event.totalSeats, 0);
    const seatsSold = events.reduce(
      (sum, event) => sum + Math.max(0, event.totalSeats - event.seatsAvailable),
      0
    );
    const projectedRevenue = events.reduce(
      (sum, event) => sum + event.totalSeats * event.ticketPrice,
      0
    );
    const categories = EVENT_CATEGORIES.map((category) => {
      const matchingEvents = events.filter((event) => event.category === category);
      const capacity = matchingEvents.reduce((sum, event) => sum + event.totalSeats, 0);
      const sold = matchingEvents.reduce(
        (sum, event) => sum + Math.max(0, event.totalSeats - event.seatsAvailable),
        0
      );
      return {
        category,
        capacity,
        sold,
        occupancy: capacity === 0 ? 0 : Math.round((sold / capacity) * 100)
      };
    });

    return {
      totalCapacity,
      seatsSold,
      occupancy: totalCapacity === 0 ? 0 : Math.round((seatsSold / totalCapacity) * 100),
      projectedRevenue,
      categories
    };
  }, [events]);

  return (
    <div className="space-y-8">
      <header className="border-b border-stone-200 pb-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-800">
          BUSINESS INTELLIGENCE
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-emerald-950">
          Analytics &amp; Reports
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
          Live ticket inventory, occupancy, and revenue outlook across your upcoming events.
        </p>
      </header>

      {error ? (
        <div className="space-y-3">
          <Notice kind="error">{error}</Notice>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              eventsApi
                .list()
                .then(setEvents)
                .catch((requestError: unknown) => {
                  setError(requestError instanceof Error ? requestError.message : "Analytics could not be loaded.");
                })
                .finally(() => setLoading(false));
            }}
            className="rounded-lg bg-[#0F5132] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B24]"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="grid min-h-56 place-items-center rounded-xl border border-stone-200 bg-white">
          <LoaderCircle aria-label="Loading analytics" className="size-7 animate-spin text-emerald-700" />
        </div>
      ) : (
        <>
          <section aria-label="Event performance metrics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            <MetricCard
              label="Total Events"
              value={numberFormat.format(events.length)}
              detail="Upcoming published events"
              icon={CalendarDays}
            />
            <MetricCard
              label="Total Capacity"
              value={numberFormat.format(metrics.totalCapacity)}
              detail="Seats across listed events"
              icon={UsersRound}
            />
            <MetricCard
              label="Seats Sold & Occupancy"
              value={numberFormat.format(metrics.seatsSold)}
              detail={`${metrics.occupancy}% occupancy`}
              icon={TicketCheck}
            />
            <MetricCard
              label="Projected Gross Revenue"
              value={formatINR(metrics.projectedRevenue)}
              detail="At full capacity, current ticket prices"
              icon={IndianRupee}
            />
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
                <BarChart3 aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="font-display text-xl text-emerald-950">Category seat fill</h2>
                <p className="mt-0.5 text-xs text-stone-500">Confirmed seat occupancy by event category</p>
              </div>
            </div>
            <div className="mt-6 space-y-5">
              {metrics.categories.map(({ category, capacity, sold, occupancy }) => (
                <div key={category}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-stone-800">{category}</span>
                    <span className="text-stone-500">
                      {numberFormat.format(sold)} / {numberFormat.format(capacity)} seats · {occupancy}%
                    </span>
                  </div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-stone-100"
                    role="progressbar"
                    aria-label={`${category} occupancy`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={occupancy}
                  >
                    <div
                      className="h-full rounded-full bg-emerald-700 transition-[width]"
                      style={{ width: `${occupancy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
