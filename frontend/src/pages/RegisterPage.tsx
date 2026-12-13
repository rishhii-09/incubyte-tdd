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
      eyebrow="CREATE ACCOUNT"
      title="Create your EventDesk account"
      description="Register to book events, manage digital passes, and review your booking history."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-[#B83B2A] hover:text-[#C84B39]">
            Sign in
          </Link>
        </>
      }
    >
      {error && <div className="mb-5"><Notice kind="error">{error}</Notice></div>}
      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <label className="block text-xs font-semibold text-slate-700">
          Your name
          <span className="relative mt-2 block">
            <UserRound aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your full name"
              className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm font-normal outline-none transition placeholder:text-slate-400 focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            />
          </span>
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Email address
          <span className="relative mt-2 block">
            <Mail aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm font-normal outline-none transition placeholder:text-slate-400 focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            />
          </span>
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Password
          <span className="relative mt-2 block">
            <LockKeyhole aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm font-normal outline-none transition placeholder:text-slate-400 focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            />
          </span>
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#E05A47] text-sm font-bold text-white transition hover:bg-[#C84B39] disabled:cursor-wait disabled:opacity-70"
        >
          {submitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
          Create your account
        </button>
      </form>
      <p className="mt-5 text-center text-[11px] leading-5 text-slate-500">
        Your account stores your profile and booking records.
      </p>
    </AuthFrame>
  );
}
