import axios, { AxiosError } from 'axios';

const baseURL = import.meta.env.VITE_API_URL ?? '/api';

export const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.response.use(
 (response) => response,
 (error: AxiosError) => {
    const status = error.response?.status;

    if (status === 500 && window.location.pathname !== '/500') {
    window.location.assign('/500');
    }

    return Promise.reject(error);
});
