import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

type Direction = 'prev' | 'next';

interface CarouselNavBtnProps {
  direction: Direction;
  onClick: () => void;
  ariaLabel?: string;
  className?: string;
}

export default function CarouselNavBtn({
  direction,
  onClick,
  ariaLabel,
  className = '',
}: CarouselNavBtnProps) {
  const isPrev = direction === 'prev';
  const defaultLabel = isPrev ? 'Previous slide' : 'Next slide';
  const positionClass = isPrev ? 'left-3 sm:left-5' : 'right-3 sm:right-5';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? defaultLabel}
      className={`absolute top-1/2 ${positionClass} z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-100/25 bg-cyan-950/60 text-stone-50 backdrop-blur-md transition hover:bg-cyan-900/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${className}`}
    >
      {isPrev ? (
        <FiChevronLeft aria-hidden="true" className="h-5 w-5" />
      ) : (
        <FiChevronRight aria-hidden="true" className="h-5 w-5" />
      )}
    </button>
  );
}