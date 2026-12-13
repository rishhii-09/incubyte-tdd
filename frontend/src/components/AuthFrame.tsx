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
    <div className="min-h-screen bg-[#F7F6F2] lg:grid lg:grid-cols-[minmax(350px,0.9fr)_1.1fr]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#0B2B22] p-10 text-emerald-50 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="absolute -bottom-28 -left-20 size-96 rounded-full border border-amber-500/15" />
        <div className="absolute -bottom-16 -left-8 size-72 rounded-full border border-amber-500/20" />
        <Link to="/" className="relative flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-amber-300 text-emerald-950">
            <TicketCheck aria-hidden="true" className="size-5" />
          </span>
          <span className="font-display text-2xl tracking-tight text-white">
            Event<span className="text-amber-300">Desk</span>
          </span>
        </Link>
        <div className="relative max-w-lg pb-12">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-amber-400">
            Your next great story
          </p>
          <blockquote className="font-display text-5xl leading-[1.08] tracking-tight text-white xl:text-6xl">
            “The best nights are the ones you didn’t want to end.”
          </blockquote>
          <div className="mt-8 flex items-center gap-3 text-xs text-zinc-400">
            <span className="h-px w-8 bg-amber-500" />
            A little more life, together.
          </div>
        </div>
        <p className="relative text-[10px] uppercase tracking-[0.18em] text-zinc-600">
          ENTERPRISE &amp; LIVE TICKETING
        </p>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:px-12 lg:py-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 transition hover:text-zinc-900"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Back to events
          </Link>
          <span className="font-display text-xl text-zinc-900 lg:hidden">
            Event<span className="text-amber-700">Desk</span>
          </span>
        </div>
        <div className="m-auto w-full max-w-md py-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-700">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl tracking-tight text-zinc-900 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-500">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 border-t border-stone-200 pt-5 text-center text-sm text-zinc-500">
            {footer}
          </div>
        </div>
      </main>
    </div>
  );
}
