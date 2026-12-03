import { useState } from 'react';
import { FiClock, FiMapPin, FiPlus, FiRefreshCw, FiTrash2 } from 'react-icons/fi';
import DataTable, { type DataColumn } from '@/components/table/data-table';
import DetailModal from '@/components/table/detail-modal';
import ListPageHeader from '@/components/table/list-page-header';
import ListPageShell from '@/components/table/list-page-shell';
import MobileCardList from '@/components/table/mobile-card';
import RowActions from '@/components/table/row-actions';
import Button from '@/components/ui/button';
import StatusBadge, { type BadgeTone } from '@/components/ui/status-badge';
import { useStages, type RaceStage, type StageStatus } from '@/hooks/useStages';
import { formatENDateTime } from '@/lib/date-format';
import { useNavigate } from 'react-router';
import ConfirmDialog from '@/components/ui/confirm-dialog';

const STATUS_TONE: Record<StageStatus, BadgeTone> = {
  Scheduled: 'sky',
  'In Progress': 'emerald',
  Completed: 'amber',
};

function formatSchedule(isoDate: string, offset: string) {
  const date = new Date(isoDate);
  const formattedDate = Number.isNaN(date.getTime())
    ? isoDate
    : date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
  const formattedTime = Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });

  return { formattedDate, formattedTime, offset };
}

export default function StageList() {
  const navigate = useNavigate();

  const { stages, deleting, loading, error, deleteStage, refetch } = useStages();
  const [selectedStage, setSelectedStage] = useState<RaceStage | null>(null);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleRequestDelete = () => {
    setDeleteError(null);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if(!selectedStage) return;

    const result = await deleteStage(selectedStage.id);
    if(result.ok) {
      setConfirmOpen(false);
      setSelectedStage(null);
      setDeleteError(null);
      return;
    }

    setDeleteError(result.error ?? 'Unable to delete stage.');
  };

  const handleView = (stage: RaceStage) => {
    setSelectedStage(stage);
  };

  const handleViewPorts = () => {
    navigate('/ports')
  }

  // Edit and Create handlers are placeholders until the modal/form is wired
  const handleEdit = (stage: RaceStage) => {
    navigate(`/stages/${stage.id}/edit`);
  };

  const handleCreate = () => {
    navigate('/stages/new');
  };

  const columns: DataColumn<RaceStage>[] = [
    {
      key: 'stage',
      header: 'Stage',
      render: (stage) => (
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold tracking-wider text-cyan-700 uppercase tabular-nums">
            {stage.code} &bull; {stage.category}
          </span>
          <span className="font-display text-base font-semibold text-cyan-950">
            {stage.name}
          </span>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'Route (Port → Port)',
      render: (stage) => (
        <div className="flex flex-col gap-0.5 text-xs text-slate-700 sm:text-sm">
          <span className="font-medium text-cyan-950">{stage.departurePort}</span>
          <span className="text-xs text-cyan-700">&rarr; {stage.arrivalPort}</span>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Scheduled Start',
      render: (stage) => {
        const { formattedDate, formattedTime, } = formatSchedule(
          stage.scheduledAt,
          stage.timezoneOffset,
        );
        return (
          <div className="flex flex-col text-xs text-slate-700 tabular-nums sm:text-sm">
            <span className="font-medium text-cyan-950">{formattedDate}</span>
            <span className="text-xs text-slate-600">
              {formattedTime}
            </span>
          </div>
        );
      },
    },
    {
      key: 'distance',
      header: 'Distance',
      render: (stage) => (
        <span className="text-xs font-semibold text-cyan-950 tabular-nums sm:text-sm">
          {stage.distanceNm.toFixed(1)} NM
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (stage) => (
        <StatusBadge label={stage.status} tone={STATUS_TONE[stage.status]} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (stage) => (
        <RowActions
          itemName={stage.name}
          onView={() => handleView(stage)}
          onEdit={() => handleEdit(stage)}
        />
      ),
    },
  ];

  return (
    <ListPageShell labelledBy="stages-heading">
      <ListPageHeader
        headingId="stages-heading"
        badge="Regatta Schedule • Stages"
        title="Race Stages & Course Legs"
        description="Inspect scheduled heats, offshore legs, departure and arrival ports, and UTC offsets across the circuit."
        countLabel={loading ? 'Loading Stages...' : `${stages.length} Active Stages`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" icon={FiMapPin}
              label="Ports"
              onClick={handleViewPorts}
            />

            <Button variant="primary" icon={FiPlus}
              label="New Stage"
              onClick={handleCreate}
            />
          </div>
        }
      />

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
      ) : loading && stages.length === 0 ? (
        <div className="rounded-2xl border border-cyan-900/10 bg-white/90 p-8 text-center text-sm font-medium text-cyan-900 shadow-sm">
          Loading stages from server...
        </div>
      ) : (
        <>
          <DataTable columns={columns} rows={stages}
            getRowKey={(stage) => stage.id}
          />

          <MobileCardList items={stages} getItemKey={(stage) => stage.id}
            renderCard={(stage) => {
              const { formattedDate, formattedTime, offset } = formatSchedule(
                stage.scheduledAt,
                stage.timezoneOffset,
              );

              return (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold tracking-wider text-cyan-700 uppercase tabular-nums">
                        {stage.code} &bull; {stage.category}
                      </span>
                      <h2 className="font-display text-lg font-semibold text-cyan-950">
                        {stage.name}
                      </h2>
                    </div>

                    <StatusBadge label={stage.status} tone={STATUS_TONE[stage.status]} />
                  </div>

                  <div className="mt-4 space-y-2 border-t border-cyan-900/10 pt-3 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <FiMapPin
                        className="h-3.5 w-3.5 shrink-0 text-cyan-700"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-cyan-950">
                          {stage.departurePort}
                        </strong>{' '}
                        &rarr;{' '}
                        <strong className="font-semibold text-cyan-950">
                          {stage.arrivalPort}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 tabular-nums">
                      <span className="inline-flex items-center gap-2">
                        <FiClock
                          className="h-3.5 w-3.5 shrink-0 text-cyan-700"
                          aria-hidden="true"
                        />
                        <span>
                          {formattedDate} &bull; {formattedTime} ({offset})
                        </span>
                      </span>
                      <span className="font-semibold text-cyan-950">
                        {stage.distanceNm.toFixed(1)} NM
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-cyan-900/10 pt-3">
                    <RowActions
                      variant="labeled"
                      itemName={stage.name}
                      onView={() => handleView(stage)}
                      onEdit={() => handleEdit(stage)}
                    />
                  </div>
                </>
              );
            }}
          />
        </>
      )}

      <DetailModal
        open={Boolean(selectedStage)}
        titleId="stage-detail-title"
        eyebrow={
          selectedStage
            ? `${selectedStage.code} • ${selectedStage.category}`
            : undefined
        }
        title={selectedStage?.name ?? ''}
        onClose={() => {
          if(!deleting) {
            setConfirmOpen(false);
            setDeleteError(null);
            setSelectedStage(null);
          }
        }}
        fields={
          selectedStage
            ? [
                {
                  label: 'Departure Port',
                  value: selectedStage.departurePort,
                },
                {
                  label: 'Arrival Port',
                  value: selectedStage.arrivalPort,
                },
                {
                  label: 'Scheduled At',
                  value: `${formatENDateTime(selectedStage.scheduledAt)}`,
                  tabular: true,
                },
                {
                  label: 'Course Distance',
                  value: `${selectedStage.distanceNm.toFixed(1)} NM`,
                  tabular: true,
                },
                {
                  label: 'Status',
                  value: (
                    <StatusBadge
                      label={selectedStage.status}
                      tone={STATUS_TONE[selectedStage.status]}
                    />
                  ),
                },
                {
                  label: 'Created at',
                  value: selectedStage.createdAt,
                  tabular: true,
                },
                {
                  label: 'Last update',
                  value: selectedStage.updatedAt,
                  tabular: true,
                },
              ]
            : []
        }
        footer={
          selectedStage && (
            <Button
              variant="danger"
              size="sm"
              icon={FiTrash2}
              label="Delete Stage"
              onClick={handleRequestDelete}
            />
          )
        }
      />

      <ConfirmDialog
        open={confirmOpen && Boolean(selectedStage)}
        title="Delete Race Stage?"
        description={
          selectedStage
            ? `Are you sure you want to delete "${selectedStage.name}" (${selectedStage.code})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Stage"
        loading={deleting}
        error={deleteError}
        onCancel={() => {
          setConfirmOpen(false);
          setDeleteError(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />
    </ListPageShell>
  );
}
