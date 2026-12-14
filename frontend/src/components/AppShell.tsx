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
  `group flex items-center gap-3 rounded-lg border-l-2 px-3 py-3 text-sm font-medium transition ${
    isActive
      ? "border-[#E05A47] bg-white/10 text-white"
      : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
  }`;

const mobileLinkStyle = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-xs transition ${
    isActive
      ? "bg-white/10 text-white"
      : "text-slate-300 hover:bg-white/5 hover:text-white"
  }`;

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-xl bg-[#E05A47] text-white">
        <TicketCheck aria-hidden="true" className="size-5" />
      </span>
      <span className="font-display text-2xl tracking-tight text-white">
        Event<span className="text-[#E05A47]">Desk</span>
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
    <div className="min-h-screen bg-[#F3F4F8] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-800 bg-[#111927] text-slate-100 lg:flex">
        <div className="fluted-glass-bg border-b border-slate-800 px-6 py-7">
          <Brand />
          <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-slate-200/75">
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
              <p className="px-3 pb-1 pt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                ADMIN
              </p>
              <NavLink to="/admin" className={linkStyle}>
                <UsersRound aria-hidden="true" className="size-4" />
                <span className="flex-1">Organizer Studio</span>
                <span className="rounded-full bg-[#E05A47]/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F08A79]">ADMIN</span>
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

        <div className="border-t border-slate-800 p-4">
          {user ? (
            <>
              <Link
                to="/profile"
                aria-label="View My Profile"
                className="mb-4 flex min-w-0 items-center gap-3 rounded-lg bg-white/5 p-3 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E05A47]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#E05A47] text-sm font-semibold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-100">
                    {user.name}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-300">
                    {user.email}
                  </p>
                  <span className="mt-1 inline-flex rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-slate-100">
                    {user.role}
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <LogOut aria-hidden="true" className="size-4" />
                Sign Out
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <NavLink
                to="/login"
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-[#E05A47] hover:text-white"
              >
                <LogIn aria-hidden="true" className="size-3.5" />
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="flex items-center justify-center gap-2 rounded-lg bg-[#E05A47] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#C84B39]"
              >
                <UserPlus aria-hidden="true" className="size-3.5" />
                Join
              </NavLink>
            </div>
          )}
          <p className="mt-5 px-2 text-[9px] font-semibold tracking-[0.12em] text-slate-400">
            ATOMIC INVENTORY • ZERO OVERBOOKING
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="fluted-glass-bg sticky top-0 z-30 border-b border-slate-800 px-4 py-3 text-white lg:hidden">
          <div className="flex items-center justify-between">
            <Brand />
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
              >
                <LogOut aria-hidden="true" className="size-5" />
              </button>
            ) : (
              <NavLink to="/login" className="text-sm font-semibold text-[#F08A79]">
                Sign in
              </NavLink>
            )}
          </div>
          <nav aria-label="Mobile navigation" className="mt-3 flex gap-2 overflow-x-auto">
            <NavLink to="/" end className={mobileLinkStyle}>
              Explore Events
            </NavLink>
            {user && (
              <NavLink to="/profile" className={mobileLinkStyle}>
                My Profile
              </NavLink>
            )}
            {user && (
              <NavLink to="/my-passes" className={mobileLinkStyle}>
                My Bookings
              </NavLink>
            )}
            {user?.role === "ADMIN" && (
              <>
                <span className="px-2 py-2 text-[10px] font-bold uppercase tracking-wider text-[#F08A79]">
                  ADMIN
                </span>
                <NavLink to="/admin" className={mobileLinkStyle}>
                  Organizer Studio
                </NavLink>
                <NavLink to="/analytics" className={mobileLinkStyle}>
                  Analytics &amp; Reports
                </NavLink>
              </>
            )}
            {user && (
              <NavLink to="/settings" className={mobileLinkStyle}>
                Settings
              </NavLink>
            )}
          </nav>
        </header>

        <main className="mx-auto min-h-screen max-w-[1500px] bg-[#F3F4F8] px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
