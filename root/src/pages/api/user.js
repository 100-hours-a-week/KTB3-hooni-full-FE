import { postMultipart, postMapping, patchMapping, getMapping, patchMultipart, HttpError } from './http.js';

export async function signup({ email, password, nickname, image }, opts = {}) {
  const formData = new FormData();
  formData.append('email', email ?? '');
  formData.append('password', password ?? '');
  formData.append('nickname', nickname ?? '');
  if (image) {
    formData.append('image', image);
  }

  try {
    return await postMultipart('/users', formData, opts);
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }

    console.error('[signup api error]', message);
    throw err;
  }
}

export async function login({ email, password }, opts = {}) {
  try {
    return await postMapping('/users/login', { email, password }, opts);
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }

    console.error('[login api error]', message);
    throw err;
  }
}

export async function updatePassword({ password }, opts = {}) {
  try {
    return await patchMapping('/users/me/change-password', { password }, opts);
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }

    console.error('[password update api error]', message);
    throw err;
  }
}

export async function updateProfile({ nickname, image }, opts = {}) {
  const formData = new FormData();
  formData.append('nickname', nickname ?? '');
  if (image) {
    formData.append('image', image);
  }

  try {
    return await patchMultipart('/users/me', formData, opts);
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }

    console.error('[profile update api error]', message);
    throw err;
  }
}

export async function fetchMyProfile(opts = {}) {
  try {
    return await getMapping('/users/me', opts);
  } catch (err) {
    let message = err?.message || 'Unknown error';
    if (err instanceof HttpError) {
      const bodyMessage = err.bodyMessage || err.body;
      if (bodyMessage) message = bodyMessage;
    }

    console.error('[login api error]', message);
    throw err;
  }
}