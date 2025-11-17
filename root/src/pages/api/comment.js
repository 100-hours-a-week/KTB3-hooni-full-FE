import { postMapping, patchMapping, getMapping, HttpError } from './http.js';

export async function createComment(postId, content, opts = {}) {
  if (!postId) {
    throw new Error('postId가 필요합니다.');
  }

  const body = { content: content ?? '' };

  try {
    return await postMapping(`/posts/${postId}/comments`, body, opts);
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }

    console.error('[createComment api error]', message);
    throw err;
  }
}

function normalizeCommentsResponse(data = {}) {
  const postId = data?.postId ?? null;
  const details = Array.isArray(data?.details) ? data.details : [];
  const paging = typeof data?.paging === 'object' && data.paging !== null
    ? {
        nextCursor: data.paging.nextCursor ?? null,
        hasNext: Boolean(data.paging.hasNext),
      }
    : { nextCursor: null, hasNext: false };

  return { postId, details, paging };
}

export async function fetchComments(postId, cursor = 0, opts = {}) {
  if (!postId) {
    throw new Error('postId가 필요합니다.');
  }

  const cursorParam = typeof cursor === 'number' || typeof cursor === 'string'
    ? cursor
    : 0;

  try {
    const data = await getMapping(`/posts/${postId}/comments?cursor=${cursorParam}`, opts);
    return normalizeCommentsResponse(data);
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }

    console.error('[fetchComments api error]', message);
    throw err;
  }
}

export async function updateComment(postId, commentId, content, opts = {}) {
  if (!postId) {
    throw new Error('postId가 필요합니다.');
  }
  if (!commentId) {
    throw new Error('commentId가 필요합니다.');
  }

  const body = { content: content ?? '' };

  try {
    return await patchMapping(`/posts/${postId}/comments/${commentId}`, body, opts);
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }
    console.error('[updateComment api error]', message);
    throw err;
  }
}
