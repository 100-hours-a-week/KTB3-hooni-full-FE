import { createPost } from '../api/post.js';
import { withAuthToken } from '../common/token/authToken.js';

const imageInput = document.getElementById('imageInput');
const fileName = document.getElementById('fileName');
const form = document.querySelector('.update-form');
const titleInput = document.getElementById('titleInput');
const contentInput = document.getElementById('contentInput');
const submitBtn = document.querySelector('.submit-btn');

document.addEventListener('DOMContentLoaded', () => {
    drawHeader();
});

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
      window.location.assign('../main_board/mainBoard.html');
    });
  }

  host.replaceWith(header);
}

if (imageInput && fileName) {
    imageInput.addEventListener('change', () => {
        fileName.textContent = imageInput.files?.[0]?.name ?? '파일을 선택해주세요.';
    });
}

if (form) {
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!submitBtn) return;

        submitBtn.disabled = true;

        const payload = {
            title: titleInput?.value.trim() ?? '',
            content: contentInput?.value.trim() ?? '',
            image: imageInput?.files?.[0],
        };

        try {
            await createPost(payload, withAuthToken());
            alert('게시글이 작성되었습니다.');
            window.location.assign('../main_board/mainBoard.html');
        } catch (err) {
            console.error('게시글 작성 실패', err);
            alert('게시글 작성에 실패했습니다. 다시 시도해주세요.');
        } finally {
            updateSubmitState();
        }
    });
}

function updateSubmitState() {
    if (!submitBtn) return;
    const hasTitle = !!titleInput?.value.trim();
    const hasContent = !!contentInput?.value.trim();
    submitBtn.disabled = !(hasTitle && hasContent);
}

[titleInput, contentInput].forEach((field) => {
    field?.addEventListener('input', updateSubmitState);
});

updateSubmitState();
