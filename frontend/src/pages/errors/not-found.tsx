import { Link, useLocation } from 'react-router';

export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <section
      aria-labelledby="not-found-heading"
      className="flex w-full flex-1 items-center justify-center bg-gradient-to-b from-[#eef7f8] via-[#e4f3f5] to-[#d9eef1] px-4 py-12 sm:px-6 lg:px-10"
    >
      <div className="w-full max-w-xl rounded-3xl border border-cyan-900/12 bg-[#f7fcfc]/90 p-8 text-center shadow-sm backdrop-blur-md sm:p-10">
        <p
          aria-hidden="true"
          className="font-display text-6xl font-semibold tracking-tight text-cyan-700 sm:text-7xl"
        >
          404
        </p>

        <h1
          id="not-found-heading"
          className="mt-2 font-display text-2xl font-semibold tracking-tight text-cyan-950 sm:text-3xl"
        >
          Page Not Found
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
          No page was found at{' '}
          <code className="rounded-md bg-cyan-900/8 px-2 py-0.5 font-mono text-xs text-cyan-950">
            {pathname}
          </code>
          .
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-stone-50 shadow-xs transition hover:from-cyan-500 hover:to-teal-500 focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}