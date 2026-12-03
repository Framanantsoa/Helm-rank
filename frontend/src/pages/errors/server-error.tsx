import { Link, useNavigate } from 'react-router';

const LAST_ROUTE_KEY = 'helmrank:lastRoute';

interface ServerErrorProps {
  message?: string;
  onRetry?: () => void;
}

export default function ServerError({ message, onRetry }: ServerErrorProps) {
  const navigate = useNavigate();

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
      return;
    }

    const lastRoute = sessionStorage.getItem(LAST_ROUTE_KEY);

    if (lastRoute && lastRoute !== window.location.pathname + window.location.search) {
      // Navigate to the last route and trigger a fresh load if needed
      navigate(lastRoute, { replace: true });
      window.location.reload();
      return;
    }

    window.location.reload();
  };

  return (
    <section
      aria-labelledby="server-error-heading"
      className="flex w-full flex-1 items-center justify-center bg-gradient-to-b from-[#eef7f8] via-[#e4f3f5] to-[#d9eef1] px-4 py-12 sm:px-6 lg:px-10"
    >
      <div className="w-full max-w-xl rounded-3xl border border-cyan-900/12 bg-[#f7fcfc]/90 p-8 text-center shadow-sm backdrop-blur-md sm:p-10">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-amber-600/25 bg-amber-500/12 px-3.5 py-1 text-xs font-semibold tracking-wider text-amber-900 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
          Rough Seas &bull; Error 500
        </div>

        <p
          aria-hidden="true"
          className="mt-4 font-display text-6xl font-semibold tracking-tight text-cyan-800 sm:text-7xl"
        >
          500
        </p>

        <h1
          id="server-error-heading"
          className="mt-2 font-display text-2xl font-semibold tracking-tight text-cyan-950 sm:text-3xl"
        >
          Race Control Hit an Unexpected Squall
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
          {message ??
            'Something went wrong on our side while loading regatta data. Please try refreshing or return to the harbor overview.'}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-stone-50 shadow-xs transition hover:from-cyan-500 hover:to-teal-500 focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Try Again
          </button>

          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl border border-cyan-800/20 bg-cyan-50/90 px-5 py-2.5 text-sm font-semibold text-cyan-950 transition hover:bg-cyan-100/80 focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}