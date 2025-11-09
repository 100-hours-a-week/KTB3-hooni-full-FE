import { login } from '../api/user.js';

const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email")
const passwordInput = document.getElementById("password")
const emailHelper = document.getElementById("email-helper");
const passwordHelper = document.getElementById("password-helper");
const loginButton = document.getElementById('login-btn');

const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
const isPassword = v => {
    const s = String(v);
    return s.length >= 8 && s.length <= 20 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /\d/.test(s) && /[^A-Za-z0-9]/.test(s);
};
loginForm.noValidate = true;

document.addEventListener('DOMContentLoaded', async () => {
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
});

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if(!validateLoginInput(email, password)) {
        return;
    }

    loginButton.disabled = true;

    try {
        const data = await login({ email, password });

        const accessToken = await extractAccessToken(data);
        if (!accessToken) {
            throw new Error('로그인 실패');
        }

        setAccessToken(accessToken, { days: 1, sameSite: 'Strict' });

        window.location.assign('../main_board/mainBoard.html')
    } catch (err) {
        showError(passwordHelper, err.message);
    } finally {
        loginButton.disabled = false;
    }
});

function validateLoginInput(email, password) {
    if (!isEmail(email)) {
        showError(emailHelper, '*올바른 이메일 주소 형식을 입력해주세요');
        return false;
    } else {
        clearError(emailHelper);
    }

    if (password.length === 0) {
        showError(passwordHelper, '*비밀번호를 입력해주세요')
        return false;
    } else {
        clearError(passwordHelper);
    }

    if (!isPassword(password)) {
        showError(passwordHelper, '*비밀번호는 8자 이상, 20자 이하이며, 대문자, 소문자, 숫자, 특수문자를 각각 최소 1개 포함해야 합니다.');
        return false;
    } else {
        clearError(passwordHelper);
    }

    return true;
}

function showError(helper, msg) {
    helper.textContent = msg;
    helper.hidden = false;
}

function clearError(helper) {
    helper.textContent = '';
    helper.hidden = true;
}

async function extractAccessToken(response) {
    const authHeader = response?.headers?.get?.('Authorization');
    if (authHeader) {
        const m = authHeader.match(/Bearer\s+(.+)/i);
        if (m) return m[1].trim();
    }

    if (response?.accessToken) {
        return response.accessToken;
    }

    try {
        if (typeof response?.json === 'function') {
            const data = await response.json();
            return data?.accessToken ?? null;
        }
    } catch (err) {
        throw new Error('토큰 에러');
    }

    return null;
}

function setAccessToken(token, { days = 1, path = '/', sameSite = 'Lax' } = {}) {
    const maxAge = Math.floor(days * 86400);
    const parts = [
        `accessToken=${encodeURIComponent(token)}`,
        `Path=${path}`,
        `Max-Age=${maxAge}`,
        `SameSite=${sameSite}`
    ];
    const isSecureCtx = location.protocol === 'https:' || location.hostname === 'localhost';
    if (isSecureCtx) parts.push('Secure');
    document.cookie = parts.join('; ');
}
