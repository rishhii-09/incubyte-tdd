import { LogOut, ShieldCheck, SlidersHorizontal, UserRound } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getPassDensity, savePassDensity, type PassDensity } from "../utils/pass-preferences";

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [density, setDensity] = useState<PassDensity>(getPassDensity);

  const updateDensity = (value: PassDensity) => {
    setDensity(value);
    savePassDensity(value);
  };

  const handleDensityChange = (value: string) => {
    if (value === "compact" || value === "comfortable") {
      updateDensity(value);
    }
  };

  const handleSignOut = () => {
    signOut();
    navigate("/");
  };

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-8">
      <header className="border-b border-stone-200 pb-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-800">PREFERENCES</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-emerald-950">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
          Manage your EventDesk profile, regional display, and account security.
        </p>
      </header>

      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-stone-100 px-5 py-4 sm:px-6">
          <span className="grid size-10 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
            <UserRound aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-xl text-emerald-950">Account &amp; Role Profile</h2>
            <p className="text-xs text-stone-500">Your account identity and access level.</p>
          </div>
        </div>
        <dl className="grid gap-5 p-5 sm:grid-cols-3 sm:p-6">
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Name</dt>
            <dd className="mt-1 text-sm font-semibold text-stone-900">{user.name}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Email</dt>
            <dd className="mt-1 break-all text-sm font-semibold text-stone-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Role</dt>
            <dd className="mt-1 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900">
              {user.role}
            </dd>
          </div>
        </dl>
      </section>

      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-stone-100 px-5 py-4 sm:px-6">
          <span className="grid size-10 place-items-center rounded-lg bg-amber-50 text-amber-800">
            <SlidersHorizontal aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-xl text-emerald-950">Regional &amp; Display Preferences</h2>
            <p className="text-xs text-stone-500">Customize how EventDesk shows your passes.</p>
          </div>
        </div>
        <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Currency &amp; locale</p>
            <p className="mt-2 text-sm font-semibold text-stone-900">INR ₹ · en-IN</p>
            <p className="mt-1 text-xs text-stone-500">Prices are displayed in Indian rupees.</p>
          </div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Pass card density
            <select
              value={density}
              onChange={(event) => handleDensityChange(event.target.value)}
              className="mt-2 block h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm font-medium normal-case tracking-normal text-stone-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
            <span className="mt-1 block text-xs font-normal normal-case tracking-normal text-stone-500">
              Saved in this browser for your next visit.
            </span>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
            <ShieldCheck aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-xl text-emerald-950">Session Security</h2>
            <p className="mt-1 text-sm leading-6 text-stone-600">
              Your EventDesk session is protected by your account token. Sign out when using a shared device.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0F5132] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B3B24]"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Sign Out
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
