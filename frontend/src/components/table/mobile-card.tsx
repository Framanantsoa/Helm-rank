import type { ReactNode } from 'react';

interface MobileCardListProps<T> {
  items: T[];
  getItemKey: (item: T) => string;
  renderCard: (item: T) => ReactNode;
}

export default function MobileCardList<T>({
  items,
  getItemKey,
  renderCard,
}: MobileCardListProps<T>) {
  return (
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {items.map((item) => (
        <article
          key={getItemKey(item)}
          className="rounded-2xl border border-cyan-900/12 bg-[#f7fcfc]/90 p-5 shadow-xs backdrop-blur-md"
        >
          {renderCard(item)}
        </article>
      ))}
    </div>
  );
}
