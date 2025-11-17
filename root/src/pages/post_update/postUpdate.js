import { fetchPostDetail, updatePost } from '../api/post.js';
import { withAuthToken } from '../common/token/authToken.js';
import { getImageObjectUrl } from '../common/image/imageGetter.js';

const NO_IMAGE_TEXT = '이미지 없음';
const imageInput = document.getElementById('imageInput');
const fileName = document.getElementById('fileName');
const form = document.querySelector('.update-form');
const titleInput = document.getElementById('titleInput');
const contentInput = document.getElementById('contentInput');
const imagePreview = document.getElementById('imagePreview');
const imagePreviewImg = document.getElementById('imagePreviewImg');
const currentPostId = getPostIdFromQuery();
const originalImageState = {
  fileName: NO_IMAGE_TEXT,
  previewUrl: null,
  objectUrl: null,
  existingImageUrl: null,
  existingImageFile: null,
};

document.addEventListener('DOMContentLoaded', async () => {
  drawHeader();

  const postId = currentPostId;
  if (!postId) {
    alert('올바른 게시글 정보가 없습니다.');
    window.location.assign('../post_detail/postDetail.html');
    return;
  }

  try {
    const post = await fetchPostDetail(postId);
    fillFormWithPost(post);
  } catch (err) {
    console.error('게시글 정보를 불러오지 못했습니다.', err);
    alert('게시글 정보를 불러오지 못했습니다.');
    window.location.assign('../post_detail/postDetail.html');
  }
});

function getPostIdFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('postId');
}

function navigateToPostDetail(postId) {
  if (!postId) {
    window.location.assign('../post_detail/postDetail.html');
    return;
  }
  const detailUrl = new URL('../post_detail/postDetail.html', window.location.href);
  detailUrl.searchParams.set('postId', postId);
  window.location.assign(detailUrl.toString());
}

function fillFormWithPost(post) {
  if (!post) return;
  if (titleInput) {
    titleInput.value = post.title ?? '';
  }
  if (contentInput) {
    contentInput.value = post.content ?? '';
  }
  const originalLabel = post.image ?? NO_IMAGE_TEXT;
  originalImageState.fileName = originalLabel;
  if (fileName) {
    fileName.textContent = originalLabel;
  }
  applyExistingImagePreview(post);
}

if (imageInput && fileName) {
  imageInput.addEventListener('change', () => {
    const nextFile = imageInput.files?.[0];
    if (!nextFile) {
      fileName.textContent = originalImageState.fileName;
      setImagePreview(originalImageState.existingImageUrl);
      originalImageState.previewUrl = originalImageState.existingImageUrl;
      return;
    }
    fileName.textContent = nextFile.name;
    if (originalImageState.objectUrl) {
      URL.revokeObjectURL(originalImageState.objectUrl);
    }
    const objectUrl = URL.createObjectURL(nextFile);
    originalImageState.objectUrl = objectUrl;
    originalImageState.previewUrl = objectUrl;
    setImagePreview(objectUrl);
    originalImageState.existingImageFile = null;
  });
}

if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const title = titleInput?.value.trim() ?? '';
    const content = contentInput?.value.trim() ?? '';
    const imageFile = await resolveImageFileForSubmit();
    
    try {
      await updatePost(
        {
          postId: currentPostId,
          title,
          content,
          image: imageFile,
        },
        withAuthToken(),
      );

      alert('게시글이 수정되었습니다.');
      navigateToPostDetail(currentPostId);
      return;
    } catch (err) {
      alert('게시글 수정에 실패했습니다. 다시 시도해주세요.');
    }
  });
}

async function drawHeader() {
  const host = document.querySelector('[data-header-component]');
  if (!host) return;

  const res = await fetch(host.dataset.headerSrc);
  const html = await res.text();
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();

  const header = tpl.content.querySelector('[data-header-root]');
  if (!header) return;

  if (host.dataset.headerBack === "false") {
    header.querySelector('[data-header-back-btn]').remove();
  }
  if (host.dataset.headerProfile === "false") {
    header.querySelector('[data-header-profile]').remove();
  }

  const headerBackButton = header.querySelector('[data-header-back-btn]');
  if (headerBackButton) {
    headerBackButton.addEventListener('click', () => {
      navigateToPostDetail(currentPostId);
    });
  }

  host.replaceWith(header);
}

window.addEventListener('beforeunload', () => {
  if (originalImageState.objectUrl) {
    URL.revokeObjectURL(originalImageState.objectUrl);
    originalImageState.objectUrl = null;
  }
});

function setImagePreview(url) {
  if (!imagePreview || !imagePreviewImg) return;
  if (!url) {
    imagePreview.classList.add('is-hidden');
    imagePreviewImg.removeAttribute('src');
    return;
  }
  imagePreviewImg.src = url;
  imagePreview.classList.remove('is-hidden');
}

function applyExistingImagePreview(post) {
  if (!post) {
    setImagePreview(null);
    return;
  }
  const directUrl = post.image ?? null;
  if (directUrl) {
    originalImageState.previewUrl = directUrl;
    originalImageState.existingImageUrl = directUrl;
    originalImageState.existingImageFile = null;
    setImagePreview(directUrl);
    return;
  }
  const imageId = post.image ?? null;
  if (!imageId) {
    originalImageState.previewUrl = null;
    originalImageState.existingImageUrl = null;
    originalImageState.existingImageFile = null;
    setImagePreview(null);
    return;
  }
  getImageObjectUrl(imageId)
    .then(({ url }) => {
      originalImageState.previewUrl = url ?? null;
      originalImageState.existingImageUrl = originalImageState.previewUrl;
      originalImageState.existingImageFile = null;
      setImagePreview(originalImageState.previewUrl);
    })
    .catch(() => {
      originalImageState.previewUrl = null;
      originalImageState.existingImageUrl = null;
      originalImageState.existingImageFile = null;
      setImagePreview(null);
    });
}

async function resolveImageFileForSubmit() {
  const providedFile = imageInput?.files?.[0];
  if (providedFile) {
    return providedFile;
  }
  if (!originalImageState.existingImageUrl) {
    return null;
  }
  if (originalImageState.existingImageFile) {
    return originalImageState.existingImageFile;
  }
  try {
    const response = await fetch(originalImageState.existingImageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch original image: ${response.status}`);
    }
    const blob = await response.blob();
    const candidateName = originalImageState.fileName && originalImageState.fileName !== NO_IMAGE_TEXT
      ? originalImageState.fileName
      : 'existing-image';
    const extension = candidateName.includes('.') ? candidateName.split('.').pop() : 'jpg';
    const fileNameToUse = candidateName.includes('.') ? candidateName : `${candidateName}.${extension}`;
    const file = new File([blob], fileNameToUse, { type: blob.type || 'application/octet-stream' });
    originalImageState.existingImageFile = file;
    return file;
  } catch (err) {
    console.warn('기존 이미지 파일을 불러오지 못했습니다.', err);
    return null;
  }
}
