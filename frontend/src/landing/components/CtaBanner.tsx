import { ArrowRight } from 'lucide-react';

export function CtaBanner() {
  return (
    <section className="landing-frame pt-2 pb-8 sm:pb-12">
      <div className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-3xl bg-[#17392c] p-6 text-white sm:p-9 md:flex-row md:items-center">
          <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
          <div className="relative max-w-xl">
            <h2 className="text-2xl leading-tight font-black tracking-tight sm:text-3xl">
              Start your glucose log
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100">
              Create an account to save your first reading and see it in your daily report.
            </p>
          </div>
          <a
            href="#/signup"
            className="relative flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-black text-[#0d6659] transition-colors hover:bg-emerald-50"
          >
            Create an account <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
    </section>
  );
}
