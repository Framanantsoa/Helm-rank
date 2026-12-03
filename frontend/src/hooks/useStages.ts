import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { api } from '@/lib/axios';
import { formatENDateTime } from '@/lib/date-format';
import { addHours, isAfter, isBefore, isValid } from 'date-fns';

export type StageStatus = 'Scheduled' | 'In Progress' | 'Completed';

export type StageCategory = 'Heat' | 'Semifinal' | 'Final';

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
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

interface ApiStagesEnvelope {
  status?: string;
  message?: string;
  data?: ApiStageItem[];
}

const CATEGORY_BY_UPPER: Record<string, StageCategory> = {
  HEAT: 'Heat',
  SEMIFINAL: 'Semifinal',
  FINAL: 'Final',
};

function normalizeCategory(raw?: string): StageCategory {
  if(!raw) return 'Heat';
  return CATEGORY_BY_UPPER[raw.trim().toUpperCase()] ?? 'Heat';
}

function deriveStatus(scheduledDate: Date, now: Date = new Date()): StageStatus {
  if(!isValid(scheduledDate)) {
    return 'Scheduled';
  }

  // Treat stages within a 4-hour window from start as in progress
  const endWindow = addHours(scheduledDate, 4);

  if(isBefore(now, scheduledDate)) {
    return 'Scheduled';
  }
  if(isAfter(now, endWindow)) {
    return 'Completed';
  }

  return 'In Progress';
}

function mapStageRow(item: ApiStageItem, index: number): RaceStage {
  const numericId = Number(item.id);
  const codeNumber = Number.isFinite(numericId) && numericId > 0 ? numericId : index + 1;
  const parsedDate =
    item.scheduledAt instanceof Date ? item.scheduledAt : new Date(item.scheduledAt);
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
    updatedAt: formatENDateTime(item.updatedAt)
  };
}

export function useStages() {
  const [stages, setStages] = useState<RaceStage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStages = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<ApiStageItem[] | ApiStagesEnvelope>('/api/stages', {
        signal,
      });

      const payload = response.data;
      const rawList = Array.isArray(payload) 
       ? payload : Array.isArray(payload?.data)
         ? payload.data : [];

      setStages(rawList.map(mapStageRow));
    } 
    catch (err: unknown) {
      if(axios.isCancel(err) || (err instanceof DOMException && err.name === 'AbortError')) {
        return;
      }
      if(axios.isAxiosError(err)) {
        const message =
          (err.response?.data as { message?: string } | undefined)?.message ??
          err.message ?? 'Failed to load stages';
        setError(message);
      } 
      else { setError('Failed to load stages'); }
    } 
    finally {
      if(!signal?.aborted) { setLoading(false); }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchStages(controller.signal);
    return () => controller.abort();
  }, [fetchStages]);

  return {
    stages,
    loading,
    error,
    refetch: () => fetchStages(),
  };
}
