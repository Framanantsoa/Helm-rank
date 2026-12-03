import { FiArrowLeft, FiRefreshCw } from 'react-icons/fi';
import ListPageHeader from '@/components/table/list-page-header';
import ListPageShell from '@/components/table/list-page-shell';
import Button from '@/components/ui/button';
import { usePorts, type Port } from '@/hooks/usePorts';

function PortCard({ port }: { port: Port }) {
    return (
        <article className="group overflow-hidden rounded-2xl border border-cyan-900/12 bg-white/95 shadow-sm transition hover:border-cyan-700/30 hover:shadow-md">
            <div className="relative h-72 w-full overflow-hidden bg-cyan-950/5 sm:h-80 lg:h-96">
                <img src={port.imageUrl} alt={port.name} loading="lazy"
                 className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.02]"
                />
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-cyan-900/10 px-5 py-4">
                <div className="min-w-0">
                    <span className="text-[11px] font-semibold tracking-wider text-cyan-700 uppercase tabular-nums">
                        Port #{port.id}
                    </span>
                    <h2 className="font-display truncate text-lg font-semibold text-cyan-950">
                        {port.name}
                    </h2>
                </div>
            </div>
        </article>
    );
}

export default function PortList() {
    const { ports, loading, error, refetch } = usePorts();

    return (
        <ListPageShell labelledBy="ports-heading">
            <ListPageHeader
             headingId="ports-heading"
             badge="Regatta Network • Harbors & Ports"
             title="Race Ports"
             description="Browse departure and arrival harbors along the race circuit."
             countLabel={loading ? 'Loading Ports...' : `${ports.length} Ports`}
             actions={
                <Button to="/stages" variant="secondary" 
                 icon={FiArrowLeft}
                 label="Stages"
                />
             }
            />

            {error ? (
                <div role="alert"
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-white/95 p-5 text-sm text-rose-900 shadow-sm"
                >
                    <span>{error}</span>
                    <Button variant="secondary" size="sm" icon={FiRefreshCw}
                    label="Retry"
                    onClick={() => void refetch()}
                    />
                </div>
            ) : loading && ports.length === 0 ? (
                <div className="rounded-2xl border border-cyan-900/10 bg-white/90 p-8 text-center text-sm font-medium text-cyan-900 shadow-sm">
                    Loading ports from server...
                </div>
            ) : ports.length === 0 ? (
                <div className="rounded-2xl border border-cyan-900/10 bg-white/90 p-8 text-center text-sm font-medium text-cyan-900 shadow-sm">
                    No ports available yet.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-2">
                    {ports.map((port) => (
                        <PortCard key={port.id} port={port} />
                    ))}
                </div>
            )}
        </ListPageShell>
    );
}
