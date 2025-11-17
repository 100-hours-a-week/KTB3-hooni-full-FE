import { confirmModal } from '../common/modal/modal.js';
import { getImageObjectUrl } from '../common/image/imageGetter.js';
import { withAuthToken } from '../common/token/authToken.js';
import { updateProfile } from '../api/user.js';

const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');
const photoChangeBtn = document.getElementById('photoChangeBtn');
const nicknameInput = document.getElementById('nicknameInput');
const form = document.querySelector('.info-form');
const primarySubmitBtn = document.querySelector('.btn-primary');
const withdrawBtn = document.querySelector('.btn-outline');

document.addEventListener('DOMContentLoaded', () => {
    drawHeader();
    initProfileForm();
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

async function initProfileForm() {
  const emailField = document.querySelector('.emailField') ?? document.getElementById('emailField');
  if (emailField) {
    const email = localStorage.getItem('email') ?? '';
    emailField.textContent = email;
  }

  const nicknameField = document.getElementById('nicknameInput');
  if (nicknameField) {
    const nickname = localStorage.getItem('nickname') ?? '';
    nicknameField.value = nickname;
  }

  const profileImageId = localStorage.getItem('profileImage');
  if (!profileImageId || !photoPreview) return;

  try {
    const { url } = await getImageObjectUrl(profileImageId, withAuthToken());
    if (!url) return;
    photoPreview.style.backgroundImage = `url(${url})`;
    photoPreview.style.backgroundSize = 'cover';
    photoPreview.style.backgroundPosition = 'center';
    updatePrimarySubmitState();
  } catch (err) {
    console.error('프로필 이미지를 불러오지 못했습니다.', err);
  }
}

photoChangeBtn?.addEventListener('click', () => {
    photoInput?.click();
});

photoInput?.addEventListener('change', () => {
    const file = photoInput.files?.[0];

    const reader = new FileReader();
    reader.onload = (e) => {
        if (photoPreview && typeof e.target?.result === 'string') {
            photoPreview.style.backgroundImage = `url(${e.target.result})`;
            photoPreview.style.backgroundSize = 'cover';
            photoPreview.style.backgroundPosition = 'center';
        }
    };
    reader.readAsDataURL(file);

    hasPersistedProfileImage = true;
    updatePrimarySubmitState();
});

nicknameInput?.addEventListener('input', () => {
    updatePrimarySubmitState();
});

form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
      await updateProfile({
        nickname: nicknameInput?.value.trim() || '',
        image: photoInput?.files?.[0] || null,
      }, withAuthToken());

      await showToast('수정 완료');
      window.location.assign('../main_board/mainBoard.html');
    } catch (err) {
      alert('회원정보 수정에 실패했습니다. 다시 시도해주세요.');
    }
});

function updatePrimarySubmitState() {
    if (!primarySubmitBtn) return;
    const nickname = nicknameInput?.value.trim() || '';
    const hasNickname = !!nickname;
    const validNickname =
        hasNickname &&
        !nickname.includes(' ') &&
        nickname.length <= 10;

    primarySubmitBtn.disabled = !validNickname;
}

withdrawBtn?.addEventListener('click', () => {
    confirmModal.open({
        title: '회원탈퇴 하시겠습니까?',
        description: '작성된 게시글과 댓글은 삭제됩니다.',
        cancelLabel: '취소',
        confirmLabel: '확인',
        actionKey: 'delete-account',
    });
});

function showToast(message, duration = 2000) {
    return new Promise((resolve) => {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = message;
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add('is-visible');
        });

        const hideToast = () => {
            toast.classList.remove('is-visible');
            const remove = () => {
                toast.remove();
                resolve();
            };
            toast.addEventListener('transitionend', remove, { once: true });
            setTimeout(remove, 250);
        };

        setTimeout(hideToast, duration);
    });
}
