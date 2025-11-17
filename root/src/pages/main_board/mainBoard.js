import { fetchPosts } from '../api/post.js';
import { getImageObjectUrl } from '../common/image/imageGetter.js';

document.addEventListener('DOMContentLoaded', () => {
  drawHeader();

  const postListSection = document.querySelector('.post-list');
  const sentinel = document.getElementById('scrollSentinel');
  if (!postListSection || !sentinel) return;

  const state = {
    page: 1,
    loading: false,
    hasNext: true,
  };

  const createBtn = document.getElementById('createBtn');
  if (createBtn) {
    createBtn.addEventListener('click', () => {
      window.location.assign('../post_create/postCreate.html');
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        loadNextPage();
      }
    });
  }, {
    root: null,
    rootMargin: '200px 0px',
    threshold: 0,
  });

  observer.observe(sentinel);
  loadNextPage();

  async function loadNextPage() {
    if (state.loading || !state.hasNext) return;
    state.loading = true;

    try {
      const { posts, hasNext, nextPage } = await fetchPosts(state.page);
    
      if (Array.isArray(posts) && posts.length > 0) {
        appendPosts(posts, postListSection, sentinel);

        state.page = nextPage;
      }

      state.hasNext = hasNext;
      if (!state.hasNext) {
        observer.disconnect();
      }
    } catch (err) {
      console.error('게시글을 불러오지 못했습니다.', err);
    } finally {
      state.loading = false;
    }
  }
});

function appendPosts(posts, postListSection, sentinel) {
  posts.forEach((post) => {
    const article = document.createElement('article');
    article.classList.add('post');

    article.innerHTML = `
      <h2>${post.title ?? ''}</h2>
      <div class="meta">
        <div class="stats">
            <span>좋아요 <span class="count">${post.likeCount ?? 0}</span></span> 
            <span>댓글 <span class="count">${post.commentCount ?? 0}</span></span>
            <span>조회수 <span class="count">${post.viewCount ?? 0}</span></span>
        </div>
            <span class="date">${post.createdAt ?? ''}</span>
      </div>
      <div class="writer">
        <div class="avatar" data-writer-avatar></div>
        <span>${post.writerName ?? ''}</span>
      </div>
    `;

    const avatarEl = article.querySelector('[data-writer-avatar]');
    if (avatarEl && post.writerProfileImage) {
      setAvatarImage(avatarEl, post.writerProfileImage);
    }

    const postId = post?.id ?? post?.postId ?? '';
    article.dataset.postId = postId;
    article.addEventListener('click', () => {
      const detailUrl = postId
        ? `../post_detail/postDetail.html?postId=${encodeURIComponent(postId)}`
        : '../post_detail/postDetail.html';
      window.location.assign(detailUrl);
    });

    postListSection.insertBefore(article, sentinel);
  });
}

function setAvatarImage(avatarEl, imageId) {
  getImageObjectUrl(imageId)
    .then(({ url }) => {
      if (!url) return;
      avatarEl.style.backgroundImage = `url(${url})`;
      avatarEl.style.backgroundSize = 'cover';
      avatarEl.style.backgroundPosition = 'center';
    })
    .catch((err) => {
      console.error('프로필 이미지를 불러오지 못했습니다.', err);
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

  host.replaceWith(header);
}
