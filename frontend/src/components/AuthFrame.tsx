import { ArrowLeft, TicketCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface AuthFrameProps {
  eyebrow: string;
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthFrame({
  eyebrow,
  title,
  description,
  footer,
  children
}: AuthFrameProps) {
  return (
    <div className="fluted-glass-bg relative flex min-h-screen flex-col overflow-hidden px-5 py-6 text-slate-900 sm:px-8 sm:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 size-96 rounded-full border border-[#E05A47]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-full border border-white/10"
      />

      <div className="relative z-10 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 transition hover:text-white"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Back to events
        </Link>
      </div>

      <div className="relative z-10 m-auto flex w-full max-w-md flex-col items-center py-8">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-[#E05A47] text-white shadow-lg shadow-[#E05A47]/25">
              <TicketCheck aria-hidden="true" className="size-5" />
            </span>
            <span className="font-display text-2xl tracking-tight text-white">
              Event<span className="text-[#F08A79]">Desk</span>
            </span>
          </Link>
          <p className="mt-3 text-sm font-medium text-slate-200">
            Manage event passes from one account.
          </p>
        </div>

        <main className="w-full rounded-2xl border border-white/25 bg-white/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B83B2A]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl tracking-tight text-slate-950 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          <div className="mt-7">{children}</div>
          <div className="mt-6 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
            {footer}
          </div>
        </main>
      </div>
    </div>
  );
}
