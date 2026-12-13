const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const TOKEN_STORAGE_KEY = 'ipms_jwt_token';

export const IS_API_ENABLED = Boolean(BASE_URL);

let authToken =
  IS_API_ENABLED && typeof window !== 'undefined'
    ? window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
    : null;

let unauthorizedCallback = null;

export function setOnUnauthorized(cb) {
  unauthorizedCallback = cb;
}

export function setApiToken(token) {
  authToken = token || null;
  if (IS_API_ENABLED && typeof window !== 'undefined') {
    if (authToken) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, authToken);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }
}

export function getApiToken() {
  return authToken;
}

export async function apiRequest(path, options = {}) {
  if (!IS_API_ENABLED) {
    throw new Error('API mode is not configured.');
  }

  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
    body: isFormData
      ? options.body
      : options.body && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : contentType.includes('application/pdf')
    ? await response.blob()
    : await response.text();

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/login')) {
      setApiToken(null);
      unauthorizedCallback?.();
    }
    const message =
      (typeof data === 'object' && data?.error) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}
