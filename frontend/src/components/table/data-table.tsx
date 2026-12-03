import type { ReactNode } from 'react';

export interface DataColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
}

export default function DataTable<T>({
  columns,
  rows,
  getRowKey,
}: DataTableProps<T>) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-cyan-900/12 bg-[#f7fcfc]/90 shadow-xs backdrop-blur-md md:block">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-cyan-900/10 bg-[#e4f2f4]/80 text-[11px] font-semibold tracking-wider text-cyan-900 uppercase">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-5 py-3.5 ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-cyan-900/10 text-sm">
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="transition hover:bg-cyan-500/6">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-4 align-middle ${
                      col.align === 'right' ? 'text-right' : ''
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
