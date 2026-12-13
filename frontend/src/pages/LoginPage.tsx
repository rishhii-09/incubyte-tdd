import { LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../api/apiClient";
import { AuthFrame } from "../components/AuthFrame";
import { Notice } from "../components/Notice";
import { useAuth } from "../auth/AuthContext";

interface LoginLocationState {
  from?: {
    pathname?: string;
  };
}

export function LoginPage() {
  const { signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signIn(email, password);
      const state = location.state as LoginLocationState | null;
      navigate(state?.from?.pathname ?? "/", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "We could not sign you in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame
      eyebrow="Welcome back"
      title="Your next moment awaits."
      description="Sign in to pick up where you left off and keep every pass close."
      footer={
        <>
          New to EventDesk?{" "}
          <Link to="/register" className="font-bold text-emerald-800 hover:text-emerald-700">
            Create an account
          </Link>
        </>
      }
    >
      {error && <div className="mb-5"><Notice kind="error">{error}</Notice></div>}
      <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
        <label className="block text-xs font-semibold text-zinc-700">
          Email address
          <span className="relative mt-2 block">
            <Mail aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-12 w-full rounded-lg border border-stone-200 bg-white pl-10 pr-3 text-sm font-normal outline-none transition placeholder:text-zinc-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </span>
        </label>
        <label className="block text-xs font-semibold text-zinc-700">
          Password
          <span className="relative mt-2 block">
            <LockKeyhole aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              className="h-12 w-full rounded-lg border border-stone-200 bg-white pl-10 pr-3 text-sm font-normal outline-none transition placeholder:text-zinc-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </span>
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5132] text-sm font-bold text-white transition hover:bg-[#0B3B24] disabled:cursor-wait disabled:opacity-70"
        >
          {submitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
          Sign in to EventDesk
        </button>
      </form>
      <p className="mt-5 text-center text-[11px] leading-5 text-zinc-400">
        Your account keeps your bookings and profile in sync.
      </p>
    </AuthFrame>
  );
}
