const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export const IS_API_ENABLED = Boolean(BASE_URL);

let authToken = null;

export function setApiToken(token) {
  authToken = token || null;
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
    : await response.text();

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data?.error) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}
