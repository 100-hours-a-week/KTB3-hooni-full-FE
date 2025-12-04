import { fetchPostDetail, updatePost } from '../api/post.js';
import { withAuthToken } from '../common/token/authToken.js';
import { fetchImageBlob } from '../common/image/imageGetter.js';

const NO_IMAGE_TEXT = '이미지 없음';
const imageInput = document.getElementById('imageInput');
const fileName = document.getElementById('fileName');
const form = document.querySelector('.form-card');
const titleInput = document.getElementById('titleInput');
const contentInput = document.getElementById('contentInput');
const imagePreview = document.getElementById('imagePreview');
const imagePreviewImg = document.getElementById('imagePreviewImg');
const currentPostId = getPostIdFromQuery();

const imageState = {
  name: NO_IMAGE_TEXT,
  blob: null,
  originalImageName: NO_IMAGE_TEXT,
  originalImageBlob: null
}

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

async function fillFormWithPost(post) {
  if (!post) return;
  if (titleInput) {
    titleInput.value = post.title ?? '';
  }
  if (contentInput) {
    contentInput.value = post.content ?? '';
  }

  imageState.name = post.image ?? NO_IMAGE_TEXT;
  imageState.originalImageName = imageState.name;

  if (imageState.name === NO_IMAGE_TEXT) {
    imageState.blob = null;
    imageState.originalImageBlob = null;
  } else {
    const imageResult = await fetchImageBlob(imageState.name);
    imageState.blob = URL.createObjectURL(imageResult.blob);
    imageState.originalImageBlob = imageState.blob;
  }

  setImage(imageState);
}

function setImage(imageState) {
  fileName.textContent = imageState.name;
  setImagePreview(imageState.blob);
}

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

if (imageInput && fileName) {
  imageInput.addEventListener('change', () => {
    const nextFile = imageInput.files?.[0];

    if (!nextFile) {
      return;
    }

    URL.revokeObjectURL(imageState.blob);

    imageState.name = nextFile.name;
    imageState.blob = URL.createObjectURL(nextFile);

    setImage(imageState);
  });
}

if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const title = titleInput?.value.trim() ?? '';
    const content = contentInput?.value.trim() ?? '';
    const imageFile = imageInput?.files?.[0] ?? null;
    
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
