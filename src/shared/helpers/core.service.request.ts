import { ApiResponse, HttpConfig, HttpMethod, QueryParams, RequestOptions } from "../interfaces/shared.interfaces";
import { ApiError } from "./apierror";

const DEFAULT_TIMEOUT_MS = 30_000;

function buildUrl(url: string, baseUrl: string, params?: QueryParams): string {
  const isAbsolute = /^https?:\/\//i.test(url);
  const full = isAbsolute ? url : `${baseUrl.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`;

  if (!params) return full;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined) search.append(key, String(value));
  }
  const qs = search.toString();
  if (!qs) return full;
  return full + (full.includes('?') ? '&' : '?') + qs;
}

function isRawBody(body: unknown): body is BodyInit {
  return (
    typeof body === 'string' ||
    (typeof FormData !== 'undefined' && body instanceof FormData) ||
    (typeof Blob !== 'undefined' && body instanceof Blob) ||
    (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) ||
    body instanceof ArrayBuffer
  );
}

async function parseBody<T>(res: Response): Promise<ApiResponse<T> | null> {
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as ApiResponse<T>;
  } catch {
    return null;
  }
}

export async function httpRequest<T = unknown>(
  method: HttpMethod,
  url: string,
  body: unknown,
  options: RequestOptions & { fullResponse: true },
  config?: HttpConfig,
): Promise<ApiResponse<T>>;
export async function httpRequest<T = unknown>(
  method: HttpMethod,
  url: string,
  body?: unknown,
  options?: RequestOptions & { fullResponse?: false },
  config?: HttpConfig,
): Promise<T>;
export async function httpRequest<T = unknown>(
  method: HttpMethod,
  url: string,
  body: unknown = undefined,
  options: RequestOptions = {},
  config: HttpConfig = {},
): Promise<T | ApiResponse<T>> {
  const {
    auth = false,
    headers: customHeaders,
    params,
    fullResponse = false,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    baseUrl = config.baseUrl ?? process.env.NEXT_PUBLIC_API_URL ?? '',
    credentials,
    cache,
  } = options;

  // 1) Headers: defaults -> content-type -> auth -> headers propios (ganan siempre)
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...config.defaultHeaders,
  };

  let payload: BodyInit | undefined;
  if (body !== undefined && body !== null && method !== 'GET') {
    if (isRawBody(body)) {
      payload = body; // FormData: el navegador pone el boundary solo
    } else {
      payload = JSON.stringify(body);
      headers['Content-Type'] = 'application/json';
    }
  }

  if (auth) {
    const token = await config.getToken?.();
    if (!token) throw new ApiError('No hay token disponible para una petición autenticada', 401);
    headers['Authorization'] = `Bearer ${token}`;
  }

  Object.assign(headers, customHeaders);

  // 2) Timeout + cancelación externa
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    let res: Response;
    try {
      res = await fetch(buildUrl(url, baseUrl, params), {
        method,
        headers,
        body: payload,
        credentials,
        cache,
        signal: controller.signal,
      });
    } catch (err) {
      if (timedOut) throw new ApiError(`Tiempo de espera agotado (${timeoutMs} ms)`, 408);
      if (err instanceof DOMException && err.name === 'AbortError') throw err; // cancelada por quien llama
      throw new ApiError(err instanceof Error ? err.message : 'Error de red', 0);
    }

    const parsed = await parseBody<T>(res);

    if (!res.ok || parsed?.error) {
      throw new ApiError(
        parsed?.message ?? res.statusText ?? 'Error en la petición',
        parsed?.status ?? res.status,
        parsed,
      );
    }

    if (fullResponse) {
      // Si no hubo cuerpo (204), se arma un ApiResponse mínimo para no romper el contrato.
      return (
        parsed ?? {
          status: res.status,
          path: url,
          method,
          message: res.statusText,
          data: undefined as T,
          error: false,
          timestamp: new Date().toISOString(),
        }
      );
    }
    return parsed?.data as T;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}