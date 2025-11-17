import { fetchPostDetail, deletePost } from '../api/post.js';
import { getImageObjectUrl } from '../common/image/imageGetter.js';
import { loadComments } from './commentDetail.js';
import { withAuthToken } from '../common/token/authToken.js';

const postContainer = document.querySelector('.post-container');
const titleEl = document.querySelector('.post-title');
const writerEl = document.querySelector('.writer');
const dateEl = document.querySelector('.post-meta .date');
const imageBox = document.querySelector('.image-box');
const contentEl = document.querySelector('.post-content');
const likeCountEl = document.getElementById('likeCount');
const viewCountEl = document.getElementById('viewCount');
const commentCountEl = document.getElementById('commentCount');
const authorAvatarEl = document.querySelector('.author-avatar');
const editBtn = document.querySelector('.post-actions .btn-edit');
const deleteBtn = document.querySelector('.post-actions .btn-delete');

document.addEventListener('DOMContentLoaded', () => {
  drawHeader();
  initEditButton();
  initDeleteButton();
  const postId = getPostIdFromQuery();
  if (!postId) {
    contentEl.textContent = '올바른 게시글 정보가 없습니다.';
    return;
  }
  loadPost(postId);
  loadComments(postId);
});

function getPostIdFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('postId');
}

async function loadPost(postId) {
  setLoadingState(true);
  try {
    const post = await fetchPostDetail(postId);
    renderPostDetail(post);
  } catch (err) {
    console.error('게시글 상세를 불러오지 못했습니다.', err);
    contentEl.textContent = '게시글을 불러오지 못했습니다.';
  } finally {
    setLoadingState(false);
  }
}

function setLoadingState(isLoading) {
  if (!postContainer) return;
  if (isLoading) {
    postContainer.setAttribute('aria-busy', 'true');
  } else {
    postContainer.removeAttribute('aria-busy');
  }
}

function renderPostDetail(post) {
  if (!post) {
    contentEl.textContent = '게시글을 찾을 수 없습니다.';
    return;
  }

  titleEl.textContent = post.title ?? '제목 없음';
  writerEl.textContent = post.writerName ?? '알 수 없음';
  const createdAt = post.createdAt ?? '';
  dateEl.textContent = createdAt ? formatDate(createdAt) : '';
  dateEl.setAttribute('datetime', createdAt || '');

  if (contentEl) {
    contentEl.textContent = post.content ?? '';
  }

  likeCountEl.textContent = `${post.likeCount ?? 0}`;
  viewCountEl.textContent = `${post.viewCount ?? 0}`;
  commentCountEl.textContent = `${post.commentCount ?? 0}`;

  setPostImage(post.image);

  setAuthorAvatar(post.writerProfileImage);

  setPostActionVisibility(!!(post.writerId == localStorage.getItem('userId')));
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('ko-KR', { hour12: false });
}

function setAuthorAvatar(imageId, fallbackUrl) {
  if (!authorAvatarEl) return;
  authorAvatarEl.style.backgroundImage = '';
  const url = fallbackUrl || '';
  if (url) {
    authorAvatarEl.style.backgroundImage = `url(${url})`;
    authorAvatarEl.style.backgroundSize = 'cover';
    authorAvatarEl.style.backgroundPosition = 'center';
    return;
  }
  if (!imageId) return;
  getImageObjectUrl(imageId)
    .then(({ url: objectUrl }) => {
      if (!objectUrl) return;
      authorAvatarEl.style.backgroundImage = `url(${objectUrl})`;
      authorAvatarEl.style.backgroundSize = 'cover';
      authorAvatarEl.style.backgroundPosition = 'center';
    })
    .catch((err) => console.error('작성자 아바타를 불러오지 못했습니다.', err));
}

function setPostImage(imageId) {
  if (!imageBox) return;
  imageBox.innerHTML = '';
  imageBox.classList.remove('has-image', 'is-hidden');

  const applyImage = (url) => {
    if (!url) {
      imageBox.classList.remove('has-image');
      imageBox.classList.add('is-hidden');
      return;
    }
    const img = document.createElement('img');
    img.src = url;
    img.alt = '게시글 이미지';
    img.addEventListener('load', () => {
      imageBox.classList.add('has-image');
      imageBox.classList.remove('is-hidden');
      imageBox.innerHTML = '';
      imageBox.appendChild(img);
    });
    img.addEventListener('error', () => {
      imageBox.classList.remove('has-image');
      imageBox.classList.add('is-hidden');
    });
  };

  if (!imageId) {
    imageBox.classList.remove('has-image');
    imageBox.classList.add('is-hidden');
    return;
  }

  getImageObjectUrl(imageId)
    .then(({ url }) => applyImage(url))
    .catch((err) => {
      console.error('게시글 이미지를 불러오지 못했습니다.', err);
      imageBox.classList.remove('has-image');
      imageBox.classList.add('is-hidden');
    });
}

function setPostActionVisibility(isAuthor) {
  if (isAuthor) {
    editBtn?.classList.remove('is-hidden');
    deleteBtn?.classList.remove('is-hidden');
  } else {
    editBtn?.classList.add('is-hidden');
    deleteBtn?.classList.add('is-hidden');
  }
}

function initEditButton() {
  if (!editBtn) return;
  editBtn.addEventListener('click', () => {
    const postId = getPostIdFromQuery();
    if (!postId) {
      alert('올바른 게시글 정보가 없습니다.');
      return;
    }
    const targetUrl = new URL('../post_update/postUpdate.html', window.location.href);
    targetUrl.searchParams.set('postId', postId);
    window.location.assign(targetUrl.toString());
  });
}

function initDeleteButton() {
  if (!deleteBtn) return;
  deleteBtn.addEventListener('click', () => {
    const postId = getPostIdFromQuery();
    openDeleteModal(postId);
  });
}

function openDeleteModal(postId) {
  if (!postId) {
    alert('올바른 게시글 정보가 없습니다.');
    return;
  }
  const modalInstance = window.confirmModal;
  if (!modalInstance) {
    window.location.assign('../common/modal/modal.html');
    return;
  }
  const postDetailUrl = new URL('./postDetail.html', window.location.href);
  postDetailUrl.searchParams.set('postId', postId);
  const handleFailure = () => {
    alert('삭제 실패. 다시 시도해주세요.');
    window.location.assign(postDetailUrl.toString());
  };
  modalInstance.open({
    title: '게시글을 삭제하시겠습니까?',
    description: '삭제된 게시글은 복구할 수 없습니다.',
    cancelLabel: '취소',
    confirmLabel: '삭제',
    actionKey: 'delete-post',
    autoClose: true,
    onCancel: () => {
      window.location.assign(postDetailUrl.toString());
    },
    onConfirm: async () => {
      try {
        const response = await deletePost({ postId }, withAuthToken());
        if (response?.status === 204) {
          alert('삭제 성공');
          window.location.assign('../main_board/mainBoard.html');
          return;
        }
        handleFailure();
      } catch (err) {
        console.error('게시글 삭제에 실패했습니다.', err);
        handleFailure();
      }
    },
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
  // propagate options
  if (host.dataset.headerBack === "false") {
    header.querySelector('[data-header-back-btn]').remove();
  }
  if (host.dataset.headerProfile === "false") {
    header.querySelector('[data-header-profile]').remove();
  }

  const headerBackButton = header.querySelector('[data-header-back-btn]');
  if (headerBackButton) {
    headerBackButton.addEventListener('click', () => {
      window.location.assign('../main_board/mainBoard.html');
    });
  }

  host.replaceWith(header);
}
