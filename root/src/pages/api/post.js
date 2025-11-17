import { postMultipart, putMultipart, getMapping, deleteMapping, HttpError } from './http.js';

export async function fetchPostDetail(postId, opts = {}) {
    if (!postId) {
        throw new Error('postId가 필요합니다.');
    }

    try {
        return await getMapping(`/posts/${postId}`, opts);
    } catch (err) {
        let message = err?.message || 'Unknown error';
        if (err instanceof HttpError) {
            const bodyMessage = err.bodyMessage || err.body;
            if (bodyMessage) message = bodyMessage;
        }

        console.error('[fetchPostDetail api error]', message);
        throw err;
    }
}

function extractPostsPayload(data) {
  if (Array.isArray(data)) return { posts: data, meta: {} };

  const envelope = data && typeof data === 'object' && !Array.isArray(data)
    ? (data.data && typeof data.data === 'object' ? data.data : data)
    : {};

  const posts = Array.isArray(envelope.elements)
    ? envelope.elements
    : Array.isArray(envelope.content)
      ? envelope.content
      : Array.isArray(envelope.posts)
        ? envelope.posts
        : Array.isArray(envelope.items)
          ? envelope.items
          : [];

  return { posts, meta: envelope };
}

function resolveHasNext(meta, posts, page) {
  if (typeof meta.hasNext === 'boolean') return meta.hasNext;
  if (typeof meta.hasMore === 'boolean') return meta.hasMore;
  if (typeof meta.last === 'boolean') return !meta.last;
  if (typeof meta.pageNum === 'number' && typeof meta.totalPage === 'number') {
    return meta.pageNum < meta.totalPage;
  }
  if (typeof meta.totalPages === 'number') return page + 1 < meta.totalPages;
  if (typeof meta.totalPage === 'number') return page + 1 < meta.totalPage;
  if (typeof meta.totalCount === 'number' && typeof meta.pageSize === 'number') {
    const totalPages = Math.ceil(meta.totalCount / meta.pageSize);
    return page + 1 < totalPages;
  }
  if (typeof meta.totalSize === 'number' && typeof meta.pageSize === 'number') {
    const totalPages = Math.ceil(meta.totalSize / meta.pageSize);
    return page + 1 < totalPages;
  }
  return posts.length > 0;
}

export async function fetchPosts(page = 1, opts = {}) {
  try {
    const data = await getMapping(`/posts?page=${page}`, opts);
    const { posts, meta } = extractPostsPayload(data ?? []);
    const hasNext = resolveHasNext(meta, posts, (meta?.pageNum ?? page) - 1);
    const nextPage = hasNext ? (meta?.pageNum ?? page) + 1 : null;
    return { posts, hasNext, nextPage };
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }

    console.error('[fetchPosts api error]', message);
    throw err;
  }
}

export async function createPost({ title, content, image }, opts = {}) {
    const formData = new FormData();
    formData.append('title', title ?? '');
    formData.append('content', content ?? '');
    if (image) {
        formData.append('image', image);
    }

    try {
        return await postMultipart('/posts', formData, opts);
    } catch (err) {
        let message = err?.message || 'Unknown error';
        if (err instanceof HttpError) {
            const bodyMessage = err.bodyMessage || err.body;
            if (bodyMessage) message = bodyMessage;
        }

        console.error('[post create api error]', message);
        throw err;
    }
}

export async function deletePost({ postId }, opts = {}) {
    if (!postId) {
        throw new Error('postId가 필요합니다.');
    }

    try {
      return await deleteMapping(`/posts/${postId}`, opts);
    } catch (err) {
        let message = err?.message || 'Unknown error';
        if (err instanceof HttpError) {
            const bodyMessage = err.bodyMessage || err.body;
            if (bodyMessage) message = bodyMessage;
        }

        console.error('[delete post api error]', message);
        throw err;
    }
}

export async function updatePost({ postId, title, content, image }, opts = {}) {
  if (!postId) {
        throw new Error('postId가 필요합니다.');
  }

  const formData = new FormData();
  formData.append('title', title ?? '');
  formData.append('content', content ?? '');
  if (image) {
      formData.append('image', image);
  }

  try {
      return await putMultipart(`/posts/${postId}`, formData, opts);
  } catch (err) {
      let message = err?.message || 'Unknown error';
      if (err instanceof HttpError) {
        const bodyMessage = err.bodyMessage || err.body;
        if (bodyMessage) message = bodyMessage;
      }

      console.error('[update post api error]', message);
      throw err;
  }
}
