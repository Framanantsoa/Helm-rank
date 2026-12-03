import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import Button from '@/components/ui/button';
import type { PaginationMeta } from '@/hooks/useCrews';

interface PaginationControlsProps {
    pagination: PaginationMeta;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
    pageSizeOptions?: number[];
    disabled?: boolean;
}

export default function PaginationControls({
 pagination,
 onPageChange,
 onLimitChange,
 pageSizeOptions = [5, 10, 20, 50],
 disabled = false,
}: PaginationControlsProps) {
    const { page, limit, totalItems, totalPages, hasPrevPage, hasNextPage } =
     pagination;

    const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
    const endItem = Math.min(page * limit, totalItems);

    return (
        <nav aria-label="Pagination"
         className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl border border-cyan-900/10 bg-white/90 px-4 py-3 text-xs text-slate-700 shadow-2xs sm:flex-row sm:text-sm"
        >
            <div className="flex flex-wrap items-center gap-3">
                <span className="tabular-nums">
                    <strong className="font-semibold text-cyan-950">{startItem}</strong>
                    {' - '}
                    <strong className="font-semibold text-cyan-950">{endItem}</strong> of{' '}
                    <strong className="font-semibold text-cyan-950">{totalItems}</strong>
                </span>

                {onLimitChange && (
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <span>Rows:</span>
                        <select value={limit} disabled={disabled}
                         onChange={(e) => onLimitChange(Number(e.target.value))}
                         className="rounded-lg border border-cyan-900/15 bg-white px-2 py-1 text-xs font-semibold text-cyan-950 focus:border-cyan-600 focus:outline-none"
                        >
                            {pageSizeOptions.map((size) => (
                                <option key={size} value={size}>{size}</option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" icon={FiChevronLeft}
                 label="Previous"
                 disabled={disabled || !hasPrevPage}
                 onClick={() => onPageChange(page - 1)}
                />

                <span className="px-2 text-xs font-semibold text-cyan-950 tabular-nums">
                    Page {page} of {totalPages}
                </span>

                <Button variant="secondary" size="sm" icon={FiChevronRight}
                 label="Next"
                 disabled={disabled || !hasNextPage}
                 onClick={() => onPageChange(page + 1)}
                />
            </div>
        </nav>
    );
}
