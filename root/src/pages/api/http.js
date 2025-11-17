const BASE_URL = 'http://localhost:8080'

export class HttpError extends Error {
  constructor(status, statusText, body = '') {
    super(statusText || 'HTTP Error');
    this.name = 'HttpError';
    this.status = status;
    this.statusText = statusText;
    this.body = body;
  }

  get bodyMessage() {
    if (!this.body) return '';
    try {
      const parsed = JSON.parse(this.body);
      return parsed?.message ?? '';
    } catch (_) {
      return this.body;
    }
  }
}

function buildUrl(path) {
  return path.startsWith('http') ? path : `${BASE_URL}${path}`;
}

async function _request(url, options = {}) {
  const {
    method = 'GET',
    headers = {},
    body,
    timeout = 8000,
    signal,
  } = options;

  // 타임아웃용 AbortController
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeout);
  const finalSignal = signal ?? ac.signal;

  try {
    const res = await fetch(buildUrl(url), {
      method,
      headers,
      body,
      signal: finalSignal,
    });

    // HTTP 4xx/5xx도 resolve 되므로 직접 체크
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new HttpError(res.status, res.statusText, text);
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export async function postMapping(path, payload, opts = {}) {
  const res = await _request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    body: JSON.stringify(payload ?? {}),
    timeout: opts.timeout ?? 8000,
    signal: opts.signal,
  });

  // JSON body가 없을 수도 있으니 방어
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    try { return await res.json(); } catch { return null; }
  }
  return null;
}

export async function getMapping(path, opts = {}) {
  const res = await _request(path, {
    method: 'GET',
    headers: { ...(opts.headers || {}) },
    timeout: opts.timeout ?? 8000,
    signal: opts.signal,
  });

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    try { return await res.json(); } catch { return null; }
  }
  return res;
}

export async function putMapping(path, payload, opts = {}) {
    const res = await _request(path, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        body: JSON.stringify(payload ?? {}),
        timeout: opts.timeout ?? 8000,
        signal: opts.signal,
    });

    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
        try { return await res.json(); } catch { return null; }
    }
    return null;
}

export async function postMultipart(path, formData, opts = {}) {
  if (!(formData instanceof FormData)) {
    throw new TypeError('postMultipart requires a FormData instance as payload');
  }

  const res = await _request(path, {
    method: 'POST',
    headers: { ...(opts.headers || {}) },
    body: formData,
    timeout: opts.timeout ?? 8000,
    signal: opts.signal,
  });

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    try { return await res.json(); } catch { return null; }
  }
  return null;
}

export async function putMultipart(path, formData, opts = {}) {
  if (!(formData instanceof FormData)) {
    throw new TypeError('putMultipart requires a FormData instance as payload');
  }

  const res = await _request(path, {
    method: 'PUT',
    headers: { ...(opts.headers || {}) },
    body: formData,
    timeout: opts.timeout ?? 8000,
    signal: opts.signal,
  });

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    try { return await res.json(); } catch { return null; }
  }
  return null;
}

export async function patchMapping(path, payload, opts = {}) {
  const res = await _request(path, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    body: JSON.stringify(payload ?? {}),
    timeout: opts.timeout ?? 8000,
    signal: opts.signal,
  });

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    try { return await res.json(); } catch { return null; }
  }
  return null;
}

export async function patchMultipart(path, formData, opts = {}) {
  if (!(formData instanceof FormData)) {
    throw new TypeError('putMultipart requires a FormData instance as payload');
  }

  const res = await _request(path, {
    method: 'PATCH',
    headers: { ...(opts.headers || {}) },
    body: formData,
    timeout: opts.timeout ?? 8000,
    signal: opts.signal,
  });

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    try { return await res.json(); } catch { return null; }
  }
  return null;
}

export async function deleteMapping(path, opts = {}) {
  const res = await _request(path, {
    method: 'DELETE',
    headers: { ...(opts.headers || {}) },
    timeout: opts.timeout ?? 8000,
    signal: opts.signal,
  });
  return res;
}
