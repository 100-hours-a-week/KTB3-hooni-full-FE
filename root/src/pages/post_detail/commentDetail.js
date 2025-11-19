import { createComment, fetchComments, updateComment } from '../api/comment.js';
import { fetchImageBlob } from '../common/image/imageGetter.js';
import { withAuthToken } from '../common/token/authToken.js';

const commentInputSection = document.querySelector('.comment-input');
const commentTextarea = commentInputSection?.querySelector('textarea');
const commentSubmitButton = commentInputSection?.querySelector('.btn-comment');
const commentInputBox = commentInputSection?.querySelector('.input-box');
const commentListContainer = document.querySelector('.comment-list-container');
const commentList = document.getElementById('commentList');
const commentTemplate = document.getElementById('comment-item-template');
const defaultSubmitLabel = commentSubmitButton?.textContent?.trim() ?? '댓글 등록';

const commentPagingState = {
  postId: null,
  nextCursor: null,
  hasNext: true,
  isLoading: false,
  initialized: false,
};
const renderedCommentIds = new Set();
const commentEditState = {
  isEditing: false,
  commentId: null,
};

function getPostIdFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('postId');
}

export async function loadComments(postIdParam, cursor = 0, options = {}) {
  const { append = false, reset = false } = options;
  if (!commentList || !commentTemplate) return;
  const postId = postIdParam ?? getPostIdFromQuery();
  if (!postId) return;

  if (shouldReset(postId, append, cursor, reset)) {
    resetCommentList(postId);
  }

  if (commentPagingState.isLoading) return;
  if (!commentPagingState.hasNext && append) return;

  let cursorToUse = cursor;
  if (append) {
    if (cursorToUse === undefined || cursorToUse === null || cursorToUse === '') {
      cursorToUse = getLastRenderedCommentId();
    }
    if (cursorToUse === undefined || cursorToUse === null || cursorToUse === '') {
      cursorToUse = commentPagingState.nextCursor;
    }
    if (cursorToUse === undefined || cursorToUse === null || cursorToUse === '') {
      return;
    }
  }

  commentList.setAttribute('aria-busy', 'true');
  commentPagingState.isLoading = true;
  try {
    const { details, paging } = await fetchComments(
        postId,
        cursorToUse ?? 0,
        withAuthToken(),
    );
    renderComments(details, { append });
    commentPagingState.postId = postId;
    commentPagingState.nextCursor = paging.nextCursor ?? null;
    commentPagingState.hasNext = Boolean(paging.hasNext);
    commentPagingState.initialized = true;
  } catch (err) {
    console.error('댓글 목록을 불러오지 못했습니다.', err);
  } finally {
    commentList.removeAttribute('aria-busy');
    commentPagingState.isLoading = false;
  }
}

function renderComment(detail) {
  if (!commentTemplate) return null;
  const node = commentTemplate.content.firstElementChild.cloneNode(true);
  node.dataset.commentId = detail.commentId ?? '';
  node.querySelector('.writerName').textContent = detail.writerName ?? '익명';
  const dateNode = node.querySelector('.date');
  const dateValue = detail.createdAt ?? '';
  dateNode.setAttribute('datetime', dateValue);
  dateNode.textContent = dateValue;
  node.querySelector('.comment-content').textContent = detail.content ?? '';
  setCommentActionVisibility(node, !!(detail.writerId == localStorage.getItem('userId')));
  const avatarEl = node.querySelector('.writer-avatar');
  setCommentAvatar(avatarEl, detail);
  return node;
}

function setCommentActionVisibility(commentNode, isAuthor) {
  if (isAuthor) {
    commentNode.querySelector('.btn-edit')?.classList.remove('is-hidden');
    commentNode.querySelector('.btn-delete')?.classList.remove('is-hidden');
  } else {
    commentNode.querySelector('.btn-edit')?.classList.add('is-hidden');
    commentNode.querySelector('.btn-delete')?.classList.add('is-hidden');
  }
}

function renderComments(details = [], { append = false } = {}) {
  if (!commentList || !commentTemplate || !details.length) return;

  if (!append) {
    commentList.replaceChildren();
    renderedCommentIds.clear();
  }

  const fragment = document.createDocumentFragment();
  details.forEach((detail) => {
    const commentId = detail.commentId;
    if (commentId === undefined || commentId === null) return;
    const commentKey = String(commentId);
    if (renderedCommentIds.has(commentKey)) return;
    const node = renderComment(detail);
    if (node) {
      fragment.appendChild(node);
      renderedCommentIds.add(commentKey);
    }
  });
  if (!fragment.childNodes.length) return;
  commentList.appendChild(fragment);
}

function resetCommentList(postId) {
  commentPagingState.postId = postId;
  commentPagingState.nextCursor = null;
  commentPagingState.hasNext = true;
  commentPagingState.initialized = false;
  if (commentList) {
    commentList.replaceChildren();
  }
  renderedCommentIds.clear();
}

function getLastRenderedCommentId() {
  const lastComment = commentList?.lastElementChild;
  const id = lastComment?.dataset.commentId;
  return id ?? null;
}

function shouldReset(postId, append, cursor, resetFlag) {
  if (resetFlag) return true;
  if (!commentPagingState.initialized) return true;
  if (postId !== commentPagingState.postId) return true;
  if (!append && cursor === 0) return true;
  return false;
}

function handleCommentScroll() {
  if (!commentListContainer) return;
  if (commentPagingState.isLoading) return;
  if (!commentPagingState.hasNext) return;

  const { scrollTop, clientHeight, scrollHeight } = commentListContainer;
  const isNearBottom = scrollTop + clientHeight >= scrollHeight - 16;
  if (!isNearBottom) return;

  const lastCommentId = getLastRenderedCommentId();
  if (!lastCommentId) return;
  loadComments(undefined, lastCommentId, { append: true });
}

async function submitComment(event) {
  event?.preventDefault();
  if (!commentTextarea) return;
  const content = commentTextarea.value.trim();
  if (!content) return;

  const postId = getPostIdFromQuery();
  if (!postId) return;

  try {
    await createComment(postId, content, withAuthToken());
    alert('댓글이 등록되었습니다.');
    commentTextarea.value = '';
    resetCommentEditState();
    await loadComments(undefined, 0, { reset: true });
  } catch (err) {
    console.error('댓글 등록에 실패했습니다.', err);
  }
}

async function submitEditedComment(event) {
  event?.preventDefault();
  if (!commentTextarea) return;
  const content = commentTextarea.value.trim();
  if (!content) return;

  const postId = getPostIdFromQuery();
  if (!postId) return;

  const commentId = commentEditState.commentId;
  if (!commentId) return;

  try {
    await updateComment(postId, commentId, content, withAuthToken());
    alert('댓글이 수정되었습니다.');
    commentTextarea.value = '';
    resetCommentEditState();
    await loadComments(undefined, 0, { reset: true });
  } catch (err) {
    console.error('댓글 수정에 실패했습니다.', err);
  }
}

function activateCommentEdit(commentNode) {
  if (!commentTextarea || !commentSubmitButton) return;
  const contentText = commentNode.querySelector('.comment-content')?.textContent ?? '';
  commentTextarea.value = contentText;
  commentTextarea.focus();
  if (commentInputSection) {
    commentInputSection.classList.add('is-editing');
  }
  if (commentInputBox) {
    commentInputBox.classList.add('is-editing');
  }
  commentSubmitButton.textContent = '댓글 수정';
  commentEditState.isEditing = true;
  commentEditState.commentId = commentNode.dataset.commentId ?? null;
}

function resetCommentEditState() {
  if (commentEditState.isEditing) {
    commentEditState.isEditing = false;
    commentEditState.commentId = null;
    if (commentInputSection) {
      commentInputSection.classList.remove('is-editing');
    }
    if (commentInputBox) {
      commentInputBox.classList.remove('is-editing');
    }
    if (commentSubmitButton) {
      commentSubmitButton.textContent = defaultSubmitLabel;
    }
  }
}

if (commentSubmitButton) {
  commentSubmitButton.addEventListener('click', (event) => {
    if (commentEditState.isEditing) {
      submitEditedComment(event);
      return;
    }
    submitComment(event);
  });
}

if (commentListContainer) {
  commentListContainer.addEventListener('scroll', handleCommentScroll, { passive: true });
}

if (commentList) {
  commentList.addEventListener('click', (event) => {
    const editButton = event.target.closest('.comment-actions .btn-edit');
    if (!editButton) return;
    const commentItem = editButton.closest('.comment-item');
    if (!commentItem) return;
    activateCommentEdit(commentItem);
  });
}

async function setCommentAvatar(avatarEl, detail) {
  if (!avatarEl || !detail) return;
  avatarEl.style.backgroundImage = '';

  const { blob } = await fetchImageBlob(detail.writerProfileImage);
  const profileImage = URL.createObjectURL(blob);

  avatarEl.style.backgroundImage = `url(${profileImage})`;
  avatarEl.style.backgroundSize = 'cover';
  avatarEl.style.backgroundPosition = 'center';
}
