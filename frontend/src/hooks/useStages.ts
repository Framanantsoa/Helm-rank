import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { addHours, isAfter, isBefore, isValid } from 'date-fns';
import { api } from '@/lib/axios';
import { formatENDateTime } from '@/lib/date-format';

export type StageStatus = 'Scheduled' | 'In Progress' | 'Completed';

export type StageCategory = 'Heat' | 'Semifinal' | 'Final';

export type StageFieldName =
  | 'name'
  | 'scheduledAt'
  | 'startingPortId'
  | 'finishingPortId'
  | 'stageType';

export type StageFieldErrors = Partial<Record<StageFieldName, string[]>>;

export interface CreateStagePayload {
  name: string;
  scheduledAt: string;
  startingPortId: number | string;
  finishingPortId: number | string;
  stageType?: StageCategory;
}

export interface CreateStageResult {
  ok: boolean;
  stage?: RaceStage;
  formErrors?: string[];
  fieldErrors?: StageFieldErrors;
}

export interface RaceStage {
  id: string;
  code: string;
  name: string;
  category: StageCategory;
  departurePort: string;
  arrivalPort: string;
  scheduledAt: string;
  timezoneOffset: string;
  status: StageStatus;
  distanceNm: number;
  createdAt: string;
  updatedAt: string;
}

export interface StageDetail extends RaceStage {
  startingId: number;
  finishingId: number;
}

export interface UpdateStagePayload {
  name?: string;
  scheduledAt?: string;
  startingPortId?: number | string;
  finishingPortId?: number | string;
  stageType?: StageCategory;
}

interface ApiStageItem {
  id: number | string;
  code?: string;
  name: string;
  type?: string;
  stageType?: string;
  starting: string;
  finishing: string;
  scheduledAt: string | Date;
  timezoneOffset: string;
  distance: number | string;

  startingId?: number | string;
  finishingId?: number | string;

  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

interface ApiStagesEnvelope {
  status?: string;
  message?: string;
  data?: ApiStageItem[];
}

interface ApiSingleStageEnvelope {
  status?: string;
  message?: string;
  data?: ApiStageItem;
}

interface BackendValidationPayload {
  status?: string;
  message?: string;
  errors?: {
    formErrors?: string[];
    fieldErrors?: Record<string, string[] | undefined>;
  };
}

const CATEGORY_BY_UPPER: Record<string, StageCategory> = {
  HEAT: 'Heat',
  SEMIFINAL: 'Semifinal',
  FINAL: 'Final',
};

function normalizeCategory(raw?: string): StageCategory {
  if (!raw) return 'Heat';
  return CATEGORY_BY_UPPER[raw.trim().toUpperCase()] ?? 'Heat';
}

function deriveStatus(scheduledDate: Date, now: Date = new Date()): StageStatus {
  if (!isValid(scheduledDate)) {
    return 'Scheduled';
  }

  // Treat stages within a 4-hour window from start as in progress
  const endWindow = addHours(scheduledDate, 4);

  if (isBefore(now, scheduledDate)) {
    return 'Scheduled';
  }
  if (isAfter(now, endWindow)) {
    return 'Completed';
  }

  return 'In Progress';
}

function mapStageRow(item: ApiStageItem, index: number): RaceStage {
  const numericId = Number(item.id);
  const codeNumber =
    Number.isFinite(numericId) && numericId > 0 ? numericId : index + 1;
  const parsedDate =
    item.scheduledAt instanceof Date
      ? item.scheduledAt
      : new Date(item.scheduledAt);
  const numericDistance = Number(item.distance);

  return {
    id: String(item.id),
    code: item.code ?? `STG-${String(codeNumber).padStart(2, '0')}`,
    name: item.name,
    category: normalizeCategory(item.type ?? item.stageType),
    departurePort: item.starting,
    arrivalPort: item.finishing,
    scheduledAt: Number.isNaN(parsedDate.getTime())
      ? String(item.scheduledAt)
      : parsedDate.toISOString(),
    timezoneOffset: item.timezoneOffset ?? '+00:00',
    status: deriveStatus(parsedDate),
    distanceNm: Number.isFinite(numericDistance) ? numericDistance : 0,
    createdAt: formatENDateTime(item.createdAt),
    updatedAt: formatENDateTime(item.updatedAt),
  };
}

function normalizeStageFieldErrors(
  raw?: Record<string, string[] | undefined>,
): StageFieldErrors {
  if (!raw) return {};
  const mapped: StageFieldErrors = {};

  (Object.keys(raw) as string[]).forEach((key) => {
    const messages = raw[key];
    if (Array.isArray(messages) && messages.length > 0) {
      mapped[key as StageFieldName] = messages;
    }
  });

  return mapped;
}

export function useStages() {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [stages, setStages] = useState<RaceStage[]>([]);
  const [creating, setCreating] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [updating, setUpdating] = useState<boolean>(false);

  const fetchStages = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<ApiStageItem[] | ApiStagesEnvelope>(
        '/api/stages',
        { signal },
      );

      const payload = response.data;
      const rawList = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

      setStages(rawList.map(mapStageRow));
    } catch (err: unknown) {
      if (
        axios.isCancel(err) ||
        (err instanceof DOMException && err.name === 'AbortError')
      ) {
        return;
      }
      if (axios.isAxiosError(err)) {
        const message =
          (err.response?.data as { message?: string } | undefined)?.message ??
          err.message ??
          'Failed to load stages';
        setError(message);
      } else {
        setError('Failed to load stages');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  const createStage = useCallback(
    async (input: CreateStagePayload): Promise<CreateStageResult> => {
      setCreating(true);

      try {
        const response = await api.post<ApiSingleStageEnvelope | ApiStageItem>(
          '/api/stages',
          input,
        );

        const rawCreated =
          'data' in response.data && response.data.data
            ? response.data.data
            : (response.data as ApiStageItem);

        const mappedStage = rawCreated
          ? mapStageRow(rawCreated, stages.length)
          : undefined;

        await fetchStages();

        return {
          ok: true,
          stage: mappedStage,
        };
      } catch (err: unknown) {
        if (axios.isAxiosError<BackendValidationPayload>(err)) {
          const data = err.response?.data;
          const fieldErrors = normalizeStageFieldErrors(
            data?.errors?.fieldErrors,
          );
          const formErrors = [...(data?.errors?.formErrors ?? [])];

          if (
            formErrors.length === 0 &&
            Object.keys(fieldErrors).length === 0
          ) {
            formErrors.push(
              data?.message || err.message || 'Failed to create stage.',
            );
          }

          return {
            ok: false,
            formErrors,
            fieldErrors,
          };
        }

        return {
          ok: false,
          formErrors: [
            err instanceof Error
              ? err.message
              : 'Unexpected error while creating stage.',
          ],
        };
      } finally {
        setCreating(false);
      }
    },
    [fetchStages, stages.length],
  );

  const deleteStage = useCallback(
    async (id: string | number): Promise<{ ok: boolean; error?: string }> => {
      setDeleting(true);

      try {
        await api.delete(`/api/stages/${id}`);
        setStages((prev) => prev.filter((stage) => stage.id !== String(id)));
        return { ok: true };
      } 
      catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          const message =
            (err.response?.data as { message?: string } | undefined)?.message ??
            err.message ??
            'Failed to delete stage';
          return { ok: false, error: message };
        }
        return { ok: false, error: 'Failed to delete stage' };
      } 
      finally {
        setDeleting(false);
      }
    },
    [],
  );

  const fetchStageById = useCallback(async (
    id: string | number, signal?: AbortSignal,
  ): Promise<{ ok: boolean; stage?: StageDetail; error?: string }> => {
    try {
      const response = await api.get<ApiSingleStageEnvelope | ApiStageItem>(
        `/api/stages/${id}`, { signal },
      );

      const rawItem =
        'data' in response.data && response.data.data
          ? response.data.data
          : (response.data as ApiStageItem);

      const base = mapStageRow(rawItem, 0);

      return {
        ok: true,
        stage: {
          ...base,
          startingId: Number(rawItem.startingId ?? 0),
          finishingId: Number(rawItem.finishingId ?? 0),
        },
      };
    } catch (err: unknown) {
      if (
        axios.isCancel(err) ||
        (err instanceof DOMException && err.name === 'AbortError')
      ) {
        return { ok: false };
      }
      if (axios.isAxiosError(err)) {
        const message =
          (err.response?.data as { message?: string } | undefined)?.message ??
          err.message ??
          'Failed to load stage details';
        return { ok: false, error: message };
      }
      return { ok: false, error: 'Failed to load stage details' };
    }
  }, 
  []);

  const updateStage = useCallback(async (
    id: string | number, input: UpdateStagePayload,
  ): Promise<CreateStageResult> => {
    setUpdating(true);

    try {
      // Change `api.put` to `api.patch` if your Express route uses PATCH
      const response = await api.patch<ApiSingleStageEnvelope | ApiStageItem>(
        `/api/stages/${id}`, input,
      );

      const rawUpdated =
        'data' in response.data && response.data.data
          ? response.data.data
          : (response.data as ApiStageItem);

      const mappedStage = rawUpdated
        ? mapStageRow(rawUpdated, 0)
        : undefined;

      await fetchStages();

      return {
        ok: true,
        stage: mappedStage,
      };
    } catch (err: unknown) {
      if (axios.isAxiosError<BackendValidationPayload>(err)) {
        const data = err.response?.data;
        const fieldErrors = normalizeStageFieldErrors(
          data?.errors?.fieldErrors,
        );
        const formErrors = [...(data?.errors?.formErrors ?? [])];

        if (
          formErrors.length === 0 &&
          Object.keys(fieldErrors).length === 0
        ) {
          formErrors.push(
            data?.message || err.message || 'Failed to update stage.',
          );
        }

        return {
          ok: false,
          formErrors,
          fieldErrors,
        };
      }

      return {
        ok: false,
        formErrors: [
          err instanceof Error ? err.message : 'Unexpected error while updating stage.',
        ],
      };
    } finally {
      setUpdating(false);
    }
  },
  [fetchStages]);


  useEffect(() => {
    const controller = new AbortController();
    void fetchStages(controller.signal);
    return () => controller.abort();
  }, [fetchStages]);

  return {
    stages,
    loading,
    error,
    creating,
    deleting,
    updating,

    refetch: () => fetchStages(),
    createStage,
    deleteStage,
    fetchStageById,
    updateStage
  };
}
