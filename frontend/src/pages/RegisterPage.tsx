import { LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../api/apiClient";
import { useAuth } from "../auth/AuthContext";
import { AuthFrame } from "../components/AuthFrame";
import { Notice } from "../components/Notice";

export function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signUp(name, email, password);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "We could not create your account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame
      eyebrow="Make room for more"
      title="Get your pass."
      description="One account for the concerts, conversations, and nights worth remembering."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-emerald-800 hover:text-emerald-700">
            Sign in
          </Link>
        </>
      }
    >
      {error && <div className="mb-5"><Notice kind="error">{error}</Notice></div>}
      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <label className="block text-xs font-semibold text-zinc-700">
          Your name
          <span className="relative mt-2 block">
            <UserRound aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="How should we call you?"
              className="h-12 w-full rounded-lg border border-stone-200 bg-white pl-10 pr-3 text-sm font-normal outline-none transition placeholder:text-zinc-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </span>
        </label>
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
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              className="h-12 w-full rounded-lg border border-stone-200 bg-white pl-10 pr-3 text-sm font-normal outline-none transition placeholder:text-zinc-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </span>
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5132] text-sm font-bold text-white transition hover:bg-[#0B3B24] disabled:cursor-wait disabled:opacity-70"
        >
          {submitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
          Create your account
        </button>
      </form>
      <p className="mt-5 text-center text-[11px] leading-5 text-zinc-400">
        By joining, you agree to keep the good energy going.
      </p>
    </AuthFrame>
  );
}
