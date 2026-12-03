import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { api } from '@/lib/axios';

export interface Port {
      id: number;
    name: string;
    imageUrl: string;
}

interface ApiPortItem {
    id: number;
    name: string;
    imageUrl: string;
}

interface ApiPortsEnvelope {
    status?: string;
    message?: string;
    data?: ApiPortItem[];
}

interface ApiSinglePortEnvelope {
    status?: string;
    message?: string;
    data?: ApiPortItem;
}


function mapPort(item: ApiPortItem): Port {
    return {
        id: item.id,
        name: item.name,
        imageUrl: item.imageUrl,
    };
}

function extractErrorMessage(err: unknown, fallback: string): string {
    if (axios.isAxiosError(err)) {
        const serverMessage = (err.response?.data as { message?: string } | undefined)
         ?.message;
        return serverMessage || err.message || fallback;
    }
    return err instanceof Error ? err.message : fallback;
}

export function usePorts() {
    const [ports, setPorts] = useState<Port[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);


    const fetchAllPorts = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.get<ApiPortsEnvelope | ApiPortItem[]>('/api/ports');
            const rawList = Array.isArray(response.data)
             ? response.data : (response.data.data ?? []);

            setPorts(rawList.map(mapPort));
        } 
        catch (err) {
            setError(extractErrorMessage(err, 'Failed to load ports.'));
        } 
        finally {
            setLoading(false);
        }
    }, []);


    const fetchPortById = useCallback(async (id: number | string): Promise<Port | null> => {
        setError(null);

        try {
            const response = await api.get<ApiSinglePortEnvelope | ApiPortItem>(`/api/ports/${id}`);
            const rawItem = 'data' in response.data && response.data.data
             ? response.data.data
             : (response.data as ApiPortItem);

            const mapped = mapPort(rawItem);

            // Keep local list cache in sync if the port already exists
            setPorts((prev) => {
                const exists = prev.some((p) => p.id === mapped.id);

                return exists 
                 ? prev.map((p) => (p.id === mapped.id ? mapped : p))
                 : [...prev, mapped];
            });

            return mapped;
        } 
        catch (err) {
            setError(extractErrorMessage(err, `Failed to load port #${id}.`));
            return null;
        }
    }, []);

    useEffect(() => {
        void fetchAllPorts();
    }, [fetchAllPorts]);

    return {
        ports,
        loading,
        error,
        refetch: fetchAllPorts,
        fetchPortById,
    };
}
