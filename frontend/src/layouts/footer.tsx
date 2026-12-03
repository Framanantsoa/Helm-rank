export default function Footer() {
    return (
        <footer className="w-full shrink-0 border-t border-cyan-900/10 bg-[#e2f1f3] py-3 text-xs text-cyan-900">
            <div className="flex w-full flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-cyan-950">HelmRank</span>
                    <span aria-hidden="true" className="text-cyan-700/50">
                        &bull;
                    </span>
                    <span className="text-cyan-800">
                        Crafted by{' '}
                        <a href="https://github.com/Framanantsoa"
                         target="_blank" rel="noreferrer"
                         className="font-semibold text-cyan-950 underline decoration-cyan-700/40 underline-offset-2 transition hover:text-cyan-700"
                        >
                        Framanantsoa
                        </a>
                    </span>
                </div>

                <span className="text-cyan-800/85">
                Live stage schedules, coastal ports, and fleet standings
                </span>
            </div>
        </footer>
    );
}
