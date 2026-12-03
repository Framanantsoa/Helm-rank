import { useEffect, useState } from 'react';
import { FiAnchor, FiPlus, FiRefreshCw, FiUser, FiUsers } from 'react-icons/fi';
import { useNavigate } from 'react-router';
import DataTable, { type DataColumn } from '@/components/table/data-table';
import ListPageHeader from '@/components/table/list-page-header';
import ListPageShell from '@/components/table/list-page-shell';
import MobileCardList from '@/components/table/mobile-card';
import PaginationControls from '@/components/table/pagination-controls';
import RowActions from '@/components/table/row-actions';
import SearchInput from '@/components/table/search-input';
import Button from '@/components/ui/button';
import { useCrews, type CrewDTO } from '@/hooks/useCrews';

export default function CrewList() {
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState<string>('');
  const {
    crews,
    pagination,
    setPage,
    setLimit,
    setSearch,
    loading,
    error,
    refetch,
  } = useCrews(10);

  // const [selectedCrew, setSelectedCrew] = useState<CrewDTO | null>(null);

  // Debounce search input before triggering GET /api/crews
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput, setSearch]);

  const handleView = (_crew: CrewDTO) => {
    // setSelectedCrew(crew);
  };

  const handleCreate = () => {
    navigate('/crews/new');
  };

  const columns: DataColumn<CrewDTO>[] = [
    {
      key: 'club',
      header: 'Club',
      render: (crew) => (
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold tracking-wider text-cyan-700 uppercase tabular-nums">
            {crew.shipName} &bull; {crew.shipCategory}
          </span>
          <span className="font-display text-base font-semibold text-cyan-950">
            {crew.clubName}
          </span>
        </div>
      ),
    },
    {
      key: 'skipper',
      header: 'Skipper',
      render: (crew) => (
        <div className="flex flex-col gap-0.5 text-xs text-slate-700 sm:text-sm">
          <span className="font-medium text-cyan-950">{crew.skipperName}</span>
          <span className="text-xs text-cyan-700">
            &rarr; {crew.skipperGender}
          </span>
        </div>
      ),
    },
    {
      key: 'count',
      header: 'Memberships',
      align: 'right',
      render: (crew) => (
        <span className="text-xs font-semibold text-cyan-950 tabular-nums sm:text-sm">
          {crew.membershipCount}
        </span>
      ),
    },
    {
      key: 'avgPosition',
      header: 'Avg Position',
      align: 'right',
      render: (crew) => (
        <span className="text-xs font-semibold text-cyan-950 tabular-nums sm:text-sm">
          {crew.avgPosition ?? '--'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (crew) => (
        <RowActions
          itemName={crew.clubName}
          onView={() => handleView(crew)}
        />
      ),
    },
  ];

  return (
    <ListPageShell labelledBy="crews-heading">
      <ListPageHeader
        headingId="crews-heading"
        badge="Fleet Registry • Crews & Skippers"
        title="Registered Crews"
        description="Manage participating equipages, skipper affiliations."
        countLabel={
          loading
            ? 'Syncing fleet...'
            : `${pagination.totalItems} ${pagination.totalItems === 1 ? 'Crew' : 'Crews'}`
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              icon={FiPlus}
              label="Register Crew"
              onClick={handleCreate}
            />
          </div>
        }
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search by club, skipper, or boat..."
          ariaLabel="Search crews"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-white/95 p-5 text-sm text-rose-900 shadow-sm"
        >
          <span>{error}</span>
          <Button
            variant="secondary"
            size="sm"
            icon={FiRefreshCw}
            label="Retry"
            onClick={() => void refetch()}
          />
        </div>
      ) : loading && crews.length === 0 ? (
        <div className="rounded-2xl border border-cyan-900/10 bg-white/90 p-8 text-center text-sm font-medium text-cyan-900 shadow-sm">
          Loading crews from server...
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={crews}
            getRowKey={(crew) => `${crew.clubId}-${crew.skipperName}-${crew.shipName}`}
          />

          <MobileCardList
            items={crews}
            getItemKey={(crew) => `${crew.clubId}-${crew.skipperName}-${crew.shipName}`}
            renderCard={(crew) => (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider text-cyan-700 uppercase tabular-nums">
                      {crew.shipCategory}
                    </span>
                    <h2 className="font-display text-lg font-semibold text-cyan-950">
                      {crew.clubName}
                    </h2>
                  </div>

                  <span className="rounded-full border border-cyan-800/15 bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-cyan-900 tabular-nums">
                    Avg: {crew.avgPosition ?? '--'}
                  </span>
                </div>

                <div className="mt-4 space-y-2 border-t border-cyan-900/10 pt-3 text-xs text-slate-700">
                  <div className="flex items-center gap-2">
                    <FiUser
                      className="h-3.5 w-3.5 shrink-0 text-cyan-700"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-semibold text-cyan-950">
                        {crew.skipperName}
                      </strong>{' '}
                      ({crew.skipperGender})
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 tabular-nums">
                    <span className="inline-flex items-center gap-2">
                      <FiAnchor
                        className="h-3.5 w-3.5 shrink-0 text-cyan-700"
                        aria-hidden="true"
                      />
                      <span>{crew.shipName}</span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-950">
                      <FiUsers
                        className="h-3.5 w-3.5 text-cyan-700"
                        aria-hidden="true"
                      />
                      {crew.membershipCount} members
                    </span>
                  </div>
                </div>

                <div className="mt-4 border-t border-cyan-900/10 pt-3">
                  <RowActions
                    variant="labeled"
                    itemName={crew.clubName}
                    onView={() => handleView(crew)}
                  />
                </div>
              </>
            )}
          />

          <PaginationControls
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={setLimit}
            disabled={loading}
          />
        </>
      )}

    </ListPageShell>
  );
}
