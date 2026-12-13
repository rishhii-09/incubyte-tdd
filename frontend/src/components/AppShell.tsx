import {
  BarChart3,
  Compass,
  LogIn,
  LogOut,
  Settings,
  TicketCheck,
  UserPlus,
  UserRound,
  UsersRound
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const linkStyle = ({ isActive }: { isActive: boolean }) =>
  `group flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
    isActive
      ? "bg-emerald-900/70 text-amber-300"
      : "text-emerald-100/70 hover:bg-emerald-900/50 hover:text-emerald-50"
  }`;

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-xl bg-amber-300 text-emerald-950">
        <TicketCheck aria-hidden="true" className="size-5" />
      </span>
      <span className="font-display text-2xl tracking-tight text-white">
        Event<span className="text-amber-300">Desk</span>
      </span>
    </div>
  );
}

export function AppShell() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-emerald-950">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-[#0B2B22] text-emerald-50 lg:flex">
        <div className="border-b border-emerald-900/70 px-6 py-7">
          <Brand />
          <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-emerald-100/60">
            ENTERPRISE &amp; LIVE TICKETING
          </p>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-1 px-4 py-6">
          <NavLink to="/" end className={linkStyle}>
            <Compass aria-hidden="true" className="size-4" />
            Explore Events
          </NavLink>
          {user && (
            <NavLink to="/profile" className={linkStyle}>
              <UserRound aria-hidden="true" className="size-4" />
              My Profile
            </NavLink>
          )}
          {user && (
            <NavLink to="/my-passes" className={linkStyle}>
              <TicketCheck aria-hidden="true" className="size-4" />
              My Bookings
            </NavLink>
          )}
          {user?.role === "ADMIN" && (
            <>
              <NavLink to="/organizer" className={linkStyle}>
                <UsersRound aria-hidden="true" className="size-4" />
                <span className="flex-1">Organizer Studio</span>
                <span className="rounded-full bg-amber-300/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300">Admin</span>
              </NavLink>
              <NavLink to="/analytics" className={linkStyle}>
                <BarChart3 aria-hidden="true" className="size-4" />
                Analytics &amp; Reports
              </NavLink>
            </>
          )}
          {user && (
            <NavLink to="/settings" className={linkStyle}>
              <Settings aria-hidden="true" className="size-4" />
              Settings
            </NavLink>
          )}
        </nav>

        <div className="border-t border-emerald-900/70 p-4">
          {user ? (
            <>
              <Link
                to="/profile"
                aria-label="View My Profile"
                className="mb-4 flex min-w-0 items-center gap-3 rounded-lg bg-emerald-950/60 p-3 transition hover:bg-emerald-900/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-800 text-sm font-semibold text-amber-200">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-emerald-50">
                    {user.name}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-emerald-100/60">
                    {user.email}
                  </p>
                  <span className="mt-1 inline-flex rounded-full bg-amber-300/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-300">
                    {user.role}
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-emerald-100/70 transition hover:bg-emerald-900/50 hover:text-white"
              >
                <LogOut aria-hidden="true" className="size-4" />
                Sign Out
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <NavLink
                to="/login"
                className="flex items-center justify-center gap-2 rounded-lg border border-emerald-800 px-3 py-2.5 text-xs font-semibold text-emerald-100 hover:border-amber-300 hover:text-amber-200"
              >
                <LogIn aria-hidden="true" className="size-3.5" />
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="flex items-center justify-center gap-2 rounded-lg bg-amber-300 px-3 py-2.5 text-xs font-semibold text-emerald-950 hover:bg-amber-200"
              >
                <UserPlus aria-hidden="true" className="size-3.5" />
                Join
              </NavLink>
            </div>
          )}
          <p className="mt-5 px-2 text-[10px] tracking-wide text-emerald-100/40">
            ENTERPRISE &amp; LIVE TICKETING
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-emerald-900/70 bg-[#0B2B22] px-4 py-3 text-white lg:hidden">
          <div className="flex items-center justify-between">
            <Brand />
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="rounded-lg p-2 text-emerald-200 hover:bg-emerald-900/70"
              >
                <LogOut aria-hidden="true" className="size-5" />
              </button>
            ) : (
              <NavLink to="/login" className="text-sm font-semibold text-amber-300">
                Sign in
              </NavLink>
            )}
          </div>
          <nav aria-label="Mobile navigation" className="mt-3 flex gap-2 overflow-x-auto">
            <NavLink to="/" end className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-900/70">
              Explore Events
            </NavLink>
            {user && (
              <NavLink to="/profile" className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-900/70">
                My Profile
              </NavLink>
            )}
            {user && (
              <NavLink to="/my-passes" className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-900/70">
                My Bookings
              </NavLink>
            )}
            {user?.role === "ADMIN" && (
              <NavLink to="/organizer" className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-900/70">
                Organizer Studio
              </NavLink>
            )}
            {user?.role === "ADMIN" && (
              <NavLink to="/analytics" className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-900/70">
                Analytics &amp; Reports
              </NavLink>
            )}
            {user && (
              <NavLink to="/settings" className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-emerald-50 hover:bg-emerald-900/70">
                Settings
              </NavLink>
            )}
          </nav>
        </header>

        <main className="mx-auto min-h-screen max-w-[1500px] bg-[#F7F6F2] px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
