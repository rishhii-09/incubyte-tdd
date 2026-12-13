import {
  Compass,
  LogIn,
  LogOut,
  TicketCheck,
  UserPlus,
  UsersRound
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const linkStyle = ({ isActive }: { isActive: boolean }) =>
  `group flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
    isActive
      ? "bg-zinc-800 text-amber-400"
      : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"
  }`;

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-xl bg-amber-500 text-zinc-950">
        <TicketCheck aria-hidden="true" className="size-5" />
      </span>
      <span className="font-display text-2xl tracking-tight text-white">
        Event<span className="text-amber-400">Desk</span>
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
    <div className="min-h-screen bg-stone-50 text-zinc-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-zinc-900 text-zinc-100 lg:flex">
        <div className="border-b border-zinc-800 px-6 py-7">
          <Brand />
          <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            ENTERPRISE &amp; LIVE TICKETING
          </p>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-1 px-4 py-6">
          <NavLink to="/" end className={linkStyle}>
            <Compass aria-hidden="true" className="size-4" />
            Explore Events
          </NavLink>
          {user && (
            <NavLink to="/my-passes" className={linkStyle}>
              <TicketCheck aria-hidden="true" className="size-4" />
              My Passes
            </NavLink>
          )}
          {user?.role === "ADMIN" && (
            <NavLink to="/organizer" className={linkStyle}>
              <UsersRound aria-hidden="true" className="size-4" />
              Organizer Studio
            </NavLink>
          )}
        </nav>

        <div className="border-t border-zinc-800 p-4">
          {user ? (
            <>
              <div className="mb-4 flex min-w-0 items-center gap-3 rounded-lg bg-zinc-800/70 p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-zinc-700 text-sm font-semibold text-amber-300">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-zinc-100">
                    {user.email}
                  </p>
                  <span className="mt-1 inline-flex rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-400">
                    {user.role}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
              >
                <LogOut aria-hidden="true" className="size-4" />
                Sign Out
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <NavLink
                to="/login"
                className="flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-3 py-2.5 text-xs font-semibold text-zinc-200 hover:border-amber-500 hover:text-amber-300"
              >
                <LogIn aria-hidden="true" className="size-3.5" />
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
              >
                <UserPlus aria-hidden="true" className="size-3.5" />
                Join
              </NavLink>
            </div>
          )}
          <p className="mt-5 px-2 text-[10px] tracking-wide text-zinc-600">
            MADE FOR THE MOMENTS THAT MATTER
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-900 px-4 py-3 text-white lg:hidden">
          <div className="flex items-center justify-between">
            <Brand />
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-800"
              >
                <LogOut aria-hidden="true" className="size-5" />
              </button>
            ) : (
              <NavLink to="/login" className="text-sm font-semibold text-amber-400">
                Sign in
              </NavLink>
            )}
          </div>
          <nav aria-label="Mobile navigation" className="mt-3 flex gap-2 overflow-x-auto">
            <NavLink to="/" end className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-800">
              Explore Events
            </NavLink>
            {user && (
              <NavLink to="/my-passes" className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-800">
                My Passes
              </NavLink>
            )}
            {user?.role === "ADMIN" && (
              <NavLink to="/organizer" className="whitespace-nowrap rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-800">
                Organizer Studio
              </NavLink>
            )}
          </nav>
        </header>

        <main className="mx-auto min-h-screen max-w-[1500px] px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
