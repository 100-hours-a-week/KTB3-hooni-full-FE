import { signup } from '../api/user.js';

const signupForm = document.getElementById('signupForm');
let submitButton = document.getElementById('submitBtn');

const avatarInput = document.getElementById('avatarInput');
const avatarButton = document.getElementById('avatarBtn');
const avatarHelper = document.getElementById('avatar-help');

const emailInput = document.getElementById('email');
const emailHelper = document.getElementById('email-help');

const passwordInput = document.getElementById('password');
const passwordConfirmInput = document.getElementById('passwordConfirm');
const passwordHelper = document.getElementById('password-help');
const passwordConfirmHelper = document.getElementById('passwordConfirm-help')

const nicknameInput = document.getElementById('nickname');
const nicknameHelper = document.getElementById('nickname-help');
const goLoginBtn = document.getElementById('goLogin');

const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());

document.addEventListener('DOMContentLoaded', async () => {
  const host = document.querySelector('[data-header-component]');
  if (!host) return;

  const res = await fetch(host.dataset.headerSrc);
  const html = await res.text();
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();

  await drawHeader();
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
      window.location.assign('../login/login.html');
    });
  }

  host.replaceWith(header);
}

avatarButton.addEventListener('click', () => {
    avatarInput.value = '';
    avatarInput.click();
});

avatarInput.addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const allow = ['image/jpeg','image/png','image/webp','image/gif'];
    if (!allow.includes(file.type)) {
        avatarHelper.textContent = '*이미지 파일만 업로드해주세요.';
        return;
    }

    const url = URL.createObjectURL(file);
    setAvatarPreview(url);
});

function setAvatarPreview(src) {
    let img = document.getElementById('avatarPreview');
    if (!img) {
        img = document.createElement('img');
        img.id = 'avatarPreview';
        img.alt = '선택된 프로필 이미지 미리보기';
        img.style.position = 'absolute';
        img.style.inset = '0';
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        avatarButton.appendChild(img);
    }
    img.hidden = false;
    img.src = src;

    const plus = avatarButton.querySelector('.avatar-plus');
    if (plus) plus.style.display = 'none';

    if (avatarHelper) avatarHelper.textContent = '';
}

function updateSubmitState() {
    const ok = validateEmail()
        && validatePassword()
        && validatePasswordConfirm()
        && validateNickname();

    submitButton.disabled = !ok;
}

function validateEmail() {
    const email = emailInput.value.trim();
    if (!email) {
        emailHelper.textContent = '*이메일을 입력해주세요';
        emailHelper.hidden = false;
        return false;
    }

    if (!isEmail(email)) {
        emailHelper.textContent = '*올바른 이메일 주소 형식을 입력해주세요.(예: example@example.com)';
        emailHelper.hidden = false;
        return false;
    }

    emailHelper.textContent = '';
    emailHelper.hidden = true;
    return true;
}

emailInput.addEventListener('blur', () => {
    updateSubmitState();
});

function validatePassword() {
    const password = passwordInput.value.trim();
    if (!password) {
        passwordHelper.textContent = '*비밀번호를 입력해주세요';
        passwordHelper.hidden = false;
        return false;
    }

    const passwordConfirm = passwordConfirmInput.value.trim();
    if (password !== passwordConfirm) {
        passwordHelper.textContent = '*비밀번호가 다릅니다';
        passwordHelper.hidden = false;
        return false;
    }

    passwordHelper.textContent = '';
    passwordHelper.hidden = true;
    return true;
}

passwordInput.addEventListener('blur', () => {
    updateSubmitState();
})

function validatePasswordConfirm() {
    const password = passwordInput.value.trim();
    const passwordConfirm = passwordConfirmInput.value.trim();

    if (!passwordConfirm) {
        passwordConfirmHelper.textContent = '*비밀번호를 한번더 입력해주세요';
        passwordConfirmHelper.hidden = false;
        return false;
    }

    if (password !== passwordConfirm) {
        passwordConfirmHelper.textContent = '*비밀번호가 다릅니다.';
        passwordConfirmHelper.hidden = false;
        return false;
    }

    passwordConfirmHelper.textContent = '';
    passwordConfirmHelper.hidden = true;
    return true;
}

passwordConfirmInput.addEventListener('blur', () => {
    updateSubmitState();
})

function validateNickname() {
    const nickname = nicknameInput.value.trim();
    if (!nickname) {
        nicknameHelper.textContent = '*닉네임을 입력해주세요.';
        nicknameHelper.hidden = false;
        return false;
    }

    if (nickname.includes(' ')) {
        nicknameHelper.textContent = '*띄어쓰기를 없애주세요';
        nicknameHelper.hidden = false;
        return false;
    }

    if (nickname.length > 10) {
        nicknameHelper.textContent = '*닉네임은 최대 10자 까지 작성 가능합니다';
        nicknameHelper.hidden = false;
        return false;
    }

    nicknameHelper.textContent = '';
    nicknameHelper.hidden = true;
    return true;
}

nicknameInput.addEventListener('blur', () => {
    updateSubmitState();
})

if (goLoginBtn) {
    goLoginBtn.addEventListener('click', () => {
        window.location.assign('../login/login.html');
    });
}

signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const avatarPreview = document.getElementById('avatarPreview');
    const file = avatarInput.files && avatarInput.files[0];
    const hasPreview = !!avatarPreview && !avatarPreview.hidden && !!avatarPreview.src;

    if (!file && !hasPreview) {
        avatarHelper.textContent = '*프로필 사진을 추가해주세요';
        return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const nickname = nicknameInput.value.trim();

    try {
        await signup({
            email,
            password,
            nickname,
            image: file,
        });

        window.location.assign('../login/login.html');
    } catch (err) {
        console.error('signup failed', err);
    }
})
