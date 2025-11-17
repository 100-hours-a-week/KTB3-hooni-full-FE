import { fetchMyProfile } from '../../api/user.js';
import { withAuthToken } from '../token/authToken.js';
import { getImageObjectUrl } from '../image/imageGetter.js';

const initializedProfileCircles = new WeakSet();
let latestProfileImageId = null;
let latestProfileImageUrl = '';
let currentProfile = null;
let currentProfileImageUrl = '';

document.addEventListener('DOMContentLoaded', () => {
  fetchProfile();
  initProfileCircles();
  observeProfileCircleMounts();
});

async function fetchProfile() {
  try {
    const data = await fetchMyProfile(withAuthToken());
    if (!data) throw new Error('No profile data');

    const profile = {
      userId: data.userId ?? data.id ?? null,
      email: data.email ?? '',
      nickname: data.nickname ?? data.name ?? '',
      profileImage: data.profileImage ?? data.profileImageId ?? data.imageId ?? '',
    };

    saveOnStorage(profile);
    currentProfile = profile;
    await renderProfile(profile);
  } catch (err) {
    console.error('프로필 정보를 불러오지 못했습니다.', err);
  }
}

function saveOnStorage(profile) {
  localStorage.setItem('userId', profile.userId ?? '');
  localStorage.setItem('email', profile.email ?? '');
  localStorage.setItem('nickname', profile.nickname ?? '');
  localStorage.setItem('profileImage', profile.profileImage ?? '');
}

async function renderProfile(profile) {
  if (!profile) return;
  const imageUrl = await resolveProfileImage(profile.profileImage);
  currentProfileImageUrl = imageUrl;
  const root = document.querySelector('[data-profile-circle]');
  if (root) {
    applyProfileToCircle(root, {
      nickname: profile.nickname || '사용자',
      imageUrl,
    });
  }
}

async function resolveProfileImage(imageId) {
  if (!imageId) {
    latestProfileImageId = null;
    latestProfileImageUrl = '';
    return '';
  }

  try {
    const { url } = await getImageObjectUrl(imageId);
    latestProfileImageId = imageId;
    latestProfileImageUrl = url || '';
    return url || '';
  } catch (err) {
    console.error('프로필 이미지를 불러오지 못했습니다.', err);
    latestProfileImageId = null;
    latestProfileImageUrl = '';
    return '';
  }
}

function applyProfileToCircle(root, { nickname, imageUrl }) {
  if (!root) return;
  const trigger = root.querySelector('[data-profile-trigger]');
  const avatar = root.querySelector('[data-profile-avatar]');
  if (trigger) {
    trigger.setAttribute('aria-label', `${nickname}의 프로필 메뉴`);
  }
  if (avatar) {
    if (imageUrl) {
      avatar.src = imageUrl;
      avatar.hidden = false;
    } else {
      avatar.removeAttribute('src');
      avatar.hidden = true;
    }
  }
  if (imageUrl) {
    root.classList.add('has-profile-image');
    root.style.setProperty('--profile-initial', '');
  } else {
    root.classList.remove('has-profile-image');
    root.style.removeProperty('--profile-initial');
  }
}

function initProfileCircles(root = document) {
  const avatar = document.querySelector('[data-profile-circle]');
  if (avatar) initProfileCircle(avatar);
}

function initProfileCircle(root) {
  if (!root || initializedProfileCircles.has(root)) return;
  initializedProfileCircles.add(root);

  const trigger = root.querySelector('[data-profile-trigger]');
  const menu    = root.querySelector('[data-profile-menu]');
  if (!trigger || !menu) return;

  const open = () => {
    root.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');

    document.addEventListener('click', onDocumentClick, true);
    document.addEventListener('keydown', onKeydown);
  };

  const close = () => {
    root.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');

    document.removeEventListener('click', onDocumentClick, true);
    document.removeEventListener('keydown', onKeydown);
  };

  const toggle = () => (root.classList.contains('is-open') ? close() : open());

  const onDocumentClick = (e) => {
    if (!root.contains(e.target)) close();
  };

  const onKeydown = (e) => {
    if (e.key === 'Escape') { close(); trigger.focus(); }
  };

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });

  menu.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-profile-action]');
    if (!btn) return;

    const action = btn.dataset.profileAction; // 'user-info' | 'password' | 'logout'
    close();

    switch (action) {
      case 'user-info':
        window.location.href = '/root/src/pages/user_update/userUpdate.html';
        break;
      case 'password':
        window.location.href = '/root/src/pages/password_update/passwordUpdate.html';
        break;
      case 'logout':
  
    }
  });
}

function observeProfileCircleMounts() {
  if (!window.MutationObserver) return;

  const observer = new MutationObserver((mutations) => {
    mutations.forEach(({ addedNodes }) => {
      addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return;
        if (node.matches('[data-profile-circle]')) {
          initProfileCircle(node);
          if (currentProfile) {
            applyProfileToCircle(node, {
              nickname: currentProfile.nickname || '사용자',
              imageUrl: currentProfileImageUrl,
            });
          }
          return;
        }
        initProfileCircles(node);
        if (currentProfile) {
          node.querySelectorAll?.('[data-profile-circle]')?.forEach((circle) => {
            applyProfileToCircle(circle, {
              nickname: currentProfile.nickname || '사용자',
              imageUrl: currentProfileImageUrl,
            });
          });
        }
      });
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
}
