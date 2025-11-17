import { updatePassword } from '../api/user.js';
import { withAuthToken } from '../common/token/authToken.js';

const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/;

document.addEventListener('DOMContentLoaded', () => {
  drawHeader();
  initPasswordForm();
});

function initPasswordForm() {
  const form = document.querySelector('[data-password-form]');
  if (!form) return;

  const passwordInput = document.getElementById('passwordInput');
  const passwordConfirmInput = document.getElementById('passwordConfirmInput');
  const passwordHelper = form.querySelector('[data-helper="password"]');
  const passwordConfirmHelper = form.querySelector('[data-helper="passwordConfirm"]');
  const submitButton = form.querySelector('.btn-submit');

  if (!passwordInput || !passwordConfirmInput || !submitButton) return;

  passwordInput.addEventListener('blur', () => {
    validatePassword(passwordInput, passwordHelper);
    updateSubmitState();
  });

  passwordConfirmInput.addEventListener('blur', () => {
    validatePasswordConfirm(passwordInput, passwordConfirmInput, passwordConfirmHelper);
    updateSubmitState();
  });

  passwordInput.addEventListener('input', () => {
    updateSubmitState();
  });

  passwordConfirmInput.addEventListener('input', () => {
    updateSubmitState();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validatePassword(passwordInput, passwordHelper) ||
        !validatePasswordConfirm(passwordInput, passwordConfirmInput, passwordConfirmHelper)) {
      return;
    }

    const password = passwordInput.value.trim();
    try {
        await updatePassword({ password }, withAuthToken());

        alert('비밀번호가 변경되었습니다.');
        form.reset();
        [passwordHelper, passwordConfirmHelper].forEach((helper) => helper && hideHelper(helper));
        updateSubmitState();

        window.location.assign('../main_board/mainBoard.html');
    } catch (err) {
        alert(err.message || '비밀번호 변경에 실패했습니다. 다시 시도해주세요.');
    }
  });

  function updateSubmitState() {
    const passwordValue = passwordInput.value.trim();
    const confirmValue = passwordConfirmInput.value.trim();
    const validPassword = getPasswordValidationState(passwordValue).valid;
    const validConfirm = getPasswordConfirmValidationState(passwordValue, confirmValue).valid;
    submitButton.disabled = !(validPassword && validConfirm);
  }

  updateSubmitState();
}

function showHelper(helper, message) {
  if (!helper) return;
  helper.textContent = message;
  helper.classList.add('is-visible');
}

function hideHelper(helper) {
  if (!helper) return;
  helper.textContent = '';
  helper.classList.remove('is-visible');
}

function validatePassword(input, helper) {
  if (!input) return false;
  const value = input.value.trim();

  const { valid, message } = getPasswordValidationState(value);
  if (!valid) {
    showHelper(helper, message);
    return false;
  }

  hideHelper(helper);
  return true;
}

function validatePasswordConfirm(passwordInput, confirmInput, helper) {
  if (!passwordInput || !confirmInput) return false;
  const password = passwordInput.value.trim();
  const confirmValue = confirmInput.value.trim();

  const { valid, message } = getPasswordConfirmValidationState(password, confirmValue);
  if (!valid) {
    showHelper(helper, message);
    return false;
  }

  hideHelper(helper);
  return true;
}

function getPasswordValidationState(value) {
  if (!value) {
    return {
      valid: false,
      message: '*비밀번호를 입력해주세요.',
    };
  }

  if (!PASSWORD_RULE.test(value)) {
    return {
      valid: false,
      message: '*비밀번호는 8~20자 영문 대소문자, 숫자, 특수문자를 모두 포함해야 합니다.',
    };
  }

  return { valid: true };
}

function getPasswordConfirmValidationState(password, confirmValue) {
  if (!confirmValue) {
    return {
      valid: false,
      message: '*비밀번호를 한번 더 입력해주세요.',
    };
  }

  if (password !== confirmValue) {
    return {
      valid: false,
      message: '*비밀번호가 다릅니다.',
    };
  }

  return { valid: true };
}

async function drawHeader() {
  const host = document.querySelector('[data-header-component]');
  if (!host) return;

  try {
    const res = await fetch(host.dataset.headerSrc);
    const html = await res.text();
    const tpl = document.createElement('template');
    tpl.innerHTML = html.trim();

    const header = tpl.content.querySelector('[data-header-root]');
    if (!header) return;

    if (host.dataset.headerBack === 'false') {
      header.querySelector('[data-header-back-btn]')?.remove();
    }
    if (host.dataset.headerProfile === 'false') {
      header.querySelector('[data-header-profile]')?.remove();
    }

    host.replaceWith(header);
  } catch (err) {
    console.error('헤더를 불러오지 못했습니다.', err);
  }
}
