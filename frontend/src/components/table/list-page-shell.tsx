import type { ReactNode } from 'react';

interface ListPageShellProps {
    labelledBy: string;
    children: ReactNode;
}

export default function ListPageShell({
 labelledBy,
 children,
}: ListPageShellProps) {
    return (
        <section
         aria-labelledby={labelledBy}
         className="flex h-dvh w-full flex-col overflow-y-auto bg-[#eef7f8] px-4 py-6 sm:px-6 lg:px-8"
        >
            <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-5">
                {children}
            </div>
        </section>
    );
}
