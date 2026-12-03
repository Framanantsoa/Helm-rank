import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { api } from '@/lib/axios';

export interface CrewDTO {
    clubId: number | string;
    clubName: string;
    skipperName: string;
    skipperGender: string;
    shipName: string;
    shipCategory: string;
    membershipCount: number;
    avgPosition: number | null;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

interface ApiCrewsResponse {
    status?: string;
    message?: string;
    data: {
        data: CrewDTO[];
        pagination: PaginationMeta;
    };
}

const DEFAULT_PAGINATION: PaginationMeta = {
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
};

export function useCrews(initialLimit = 10) {
    const [crews, setCrews] = useState<CrewDTO[]>([]);
    const [pagination, setPagination] = useState<PaginationMeta>({
        ...DEFAULT_PAGINATION,
        limit: initialLimit,
    });
    const [page, setPage] = useState<number>(1);
    const [limit, setLimit] = useState<number>(initialLimit);
    const [search, setSearch] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCrews = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.get<ApiCrewsResponse>('/api/crews', {
                signal,
                params: { page, limit,
                 ...(search.trim() ? { search: search.trim() } : {}),
                },
            });

            const payload = response.data?.data;
            setCrews(payload?.data ?? []);
            setPagination(payload?.pagination ?? DEFAULT_PAGINATION);
        } 
        catch (err: unknown) {
            if(axios.isCancel(err) ||
             (err instanceof DOMException && err.name === 'AbortError')
            ) { return; }

            if(axios.isAxiosError(err)) {
                const message =
                 (err.response?.data as { message?: string } | undefined)?.message ??
                 err.message ?? 'Failed to load crews';
                setError(message);
            } 
            else {
                setError('Failed to load crews');
            }
        } finally {
            if(!signal?.aborted) {
                setLoading(false);
            }
        }
        },
    [page, limit, search]);

    useEffect(() => {
        const controller = new AbortController();
        void fetchCrews(controller.signal);
        return () => controller.abort();
    }, [fetchCrews]);

    const handleSearchChange = useCallback((value: string) => {
        setSearch(value);
        setPage(1);
    }, []);

    const handleLimitChange = useCallback((nextLimit: number) => {
        setLimit(nextLimit);
        setPage(1);
    }, []);

    return {
        crews,
        pagination,
        page,
        setPage,
        limit,
        setLimit: handleLimitChange,
        search,
        setSearch: handleSearchChange,
        loading,
        error,
        refetch: () => fetchCrews(),
    };
}
