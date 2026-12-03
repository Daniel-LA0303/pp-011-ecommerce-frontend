'use client';
import { useCallback, useContext, useMemo, useRef, useState } from "react";
import { ApiResponse, HttpConfig, HttpMethod, RequestOptions } from "../interfaces/shared.interfaces";
import { httpRequest } from "../helpers/core.service.request";
import { AuthContext } from "@/features/contexts/auth/AuthContext";


interface GetFn {
    <T = unknown>(url: string, options: RequestOptions & { fullResponse: true }): Promise<ApiResponse<T>>;
    <T = unknown>(url: string, options?: RequestOptions & { fullResponse?: false }): Promise<T>;
}

interface BodyFn {
    <T = unknown>(url: string, body: unknown, options: RequestOptions & { fullResponse: true }): Promise<ApiResponse<T>>;
    <T = unknown>(url: string, body?: unknown, options?: RequestOptions & { fullResponse?: false }): Promise<T>;
}

export interface UseApi {
    get: GetFn;
    post: BodyFn;
    put: BodyFn;
    patch: BodyFn;
    delete: GetFn;
    /** true mientras haya al menos una petición en vuelo hecha con este hook. */
    loading: boolean;
}

const readTokenFromSession = (): string | null => {
    // Guard for server-side rendering, where localStorage does not exist
    if (typeof window === 'undefined') return null;

    try {
        const saved = localStorage.getItem('session');
        if (!saved) return null;

        const parsed = JSON.parse(saved);
        return parsed?.token ?? null;
    } catch {
        return null;
    }
};

export function useApi(config: HttpConfig = {}): UseApi {
    // El config se lee desde un ref: las funciones del hook son estables aunque el config cambie.


    const auth = useContext(AuthContext);
    const sessionRef = useRef(auth?.session ?? null);
    sessionRef.current = auth?.session ?? null;

    const configRef = useRef<HttpConfig>({});
    configRef.current = {
        ...config,
        // Token priority: caller's getToken -> context session -> localStorage
        getToken: async () =>
            (await config.getToken?.()) ??
            sessionRef.current?.token ??
            readTokenFromSession(),
    };


    // Contador (no booleano) para que peticiones simultáneas no se pisen el estado.
    const [pending, setPending] = useState(0);

    const run = useCallback(
        async (method: HttpMethod, url: string, body: unknown, options?: RequestOptions) => {
            setPending((n) => n + 1);
            try {
                return await httpRequest(method, url, body, options as never, configRef.current);
            } finally {
                setPending((n) => n - 1);
            }
        },
        [],
    );

    return useMemo<UseApi>(
        () => ({
            get: ((url: string, options?: RequestOptions) => run('GET', url, undefined, options)) as GetFn,
            post: ((url: string, body?: unknown, options?: RequestOptions) => run('POST', url, body, options)) as BodyFn,
            put: ((url: string, body?: unknown, options?: RequestOptions) => run('PUT', url, body, options)) as BodyFn,
            patch: ((url: string, body?: unknown, options?: RequestOptions) => run('PATCH', url, body, options)) as BodyFn,
            delete: ((url: string, options?: RequestOptions) => run('DELETE', url, undefined, options)) as GetFn,
            loading: pending > 0,
        }),
        [run, pending],
    );
}

/* -------------------------------------------------------------------------- */
/*  Ejemplos de uso                                                           */
/* -------------------------------------------------------------------------- */
/*
const api = useApi({ getToken: () => localStorage.getItem('token') });

// Pública, solo `data`
const products = await api.get<Product[]>('/products', { params: { page: 1 } });

// Autenticada
const me = await api.get<User>('/users/me', { auth: true });

// Con headers propios (ej. pagos)
const payment = await api.post<Payment>('/payments', { amount: 100 }, {
  auth: true,
  headers: { 'X-Idempotency-Key': crypto.randomUUID(), 'X-Device-Id': deviceId },
});

// Respuesta completa (status, message, timestamp...)
const full = await api.get<User>('/users/1', { fullResponse: true });
console.log(full.status, full.message, full.data);

// Manejo de errores
try {
  await api.delete('/orders/5', { auth: true });
} catch (e) {
  if (e instanceof ApiError) console.log(e.status, e.message, e.response?.data);
}
*/