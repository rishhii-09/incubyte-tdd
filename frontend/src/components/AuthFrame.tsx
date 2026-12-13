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
    <div className="min-h-screen bg-[#F3F4F8] lg:grid lg:grid-cols-[minmax(350px,0.9fr)_1.1fr]">
      <aside className="fluted-glass-bg relative hidden min-h-screen overflow-hidden border-r border-slate-800 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="absolute -bottom-28 -left-20 size-96 rounded-full border border-[#E05A47]/20" />
        <div className="absolute -bottom-16 -left-8 size-72 rounded-full border border-white/10" />
        <Link to="/" className="relative flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[#E05A47] text-white">
            <TicketCheck aria-hidden="true" className="size-5" />
          </span>
          <span className="font-display text-2xl tracking-tight text-white">
            Event<span className="text-[#F08A79]">Desk</span>
          </span>
        </Link>
        <div className="relative max-w-lg pb-12">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-[#F08A79]">
            EVENTDESK ACCOUNT ACCESS
          </p>
          <h2 className="font-display text-4xl leading-tight tracking-tight text-white xl:text-5xl">
            Manage event passes from one account.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-slate-200">
            Review verified inventory, complete checkout, and access your booking history.
          </p>
        </div>
        <p className="relative text-[10px] uppercase tracking-[0.18em] text-slate-300/70">
          ENTERPRISE &amp; LIVE TICKETING
        </p>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-5 text-slate-900 sm:px-8 lg:px-12 lg:py-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-slate-950"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Back to events
          </Link>
          <span className="font-display text-xl text-slate-950 lg:hidden">
            Event<span className="text-[#E05A47]">Desk</span>
          </span>
        </div>
        <div className="m-auto w-full max-w-md py-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B83B2A]">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl tracking-tight text-slate-950 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
            {footer}
          </div>
        </div>
      </main>
    </div>
  );
}
