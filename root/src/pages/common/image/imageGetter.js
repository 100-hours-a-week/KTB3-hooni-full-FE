import { getMapping } from '../../api/http.js';

const imageUrlCache = new Map();

export async function fetchImageBlob(imageId, opts = {}) {
  if (!imageId) return null;

  const response = await getMapping(`/images/${imageId}`);
  if (!response) return null;

  const contentType = typeof response.headers?.get === 'function'
    ? (response.headers.get('content-type') || '')
    : '';

  if (response instanceof Blob) {
    return { blob: response, contentType };
  }

  if (typeof response.blob === 'function') {
    const blob = await response.blob();
    return { blob, contentType };
  }

  return null;
}

export async function getImageObjectUrl(imageId, opts = {}) {
  if (!imageId) return { url: '', contentType: '' };
  if (imageUrlCache.has(imageId)) {
    return imageUrlCache.get(imageId);
  }

  const result = await fetchImageBlob(imageId, opts);
  if (!result) return { url: '', contentType: '' };

  const objectUrl = URL.createObjectURL(result.blob);
  const payload = { url: objectUrl, contentType: result.contentType };
  imageUrlCache.set(imageId, payload);
  return payload;
}

export function revokeImageObjectUrl(imageId) {
  const cached = imageUrlCache.get(imageId);
  if (cached?.url) {
    URL.revokeObjectURL(cached.url);
  }
  imageUrlCache.delete(imageId);
}
