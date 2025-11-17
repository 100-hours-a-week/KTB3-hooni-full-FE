function ConfirmModal(rootElement) {
    if (!(this instanceof ConfirmModal)) {
        return new ConfirmModal(rootElement);
    }

    this.root = rootElement;
    this.currentConfig = null;
    this.currentHandlers = {
        onConfirm: null,
        onCancel: null,
    };

    this.handleKeydown = this.handleKeydown.bind(this);
    this.handleBackdropClick = this.handleBackdropClick.bind(this);

    this.defaultConfig = {
        title: '알림',
        description: '',
        cancelLabel: '취소',
        confirmLabel: '확인',
    };

    if (!this.root) {
        return;
    }

    this.root.classList.add('is-hidden');
    this.panel = this.root.querySelector('.modal-panel');
    this.titleEl = this.root.querySelector('#modalTitle');
    this.descriptionEl = this.root.querySelector('#modalDescription');
    this.cancelBtn = this.root.querySelector('[data-modal-cancel]');
    this.confirmBtn = this.root.querySelector('[data-modal-confirm]');

    this.cancelBtn?.addEventListener('click', () => this.handleCancel());
    this.confirmBtn?.addEventListener('click', () => this.handleConfirm());
    this.root.addEventListener('click', this.handleBackdropClick);

    const { content, autoOpen } = ConfirmModal.readDatasetOptions(this.root);
    if (content && Object.keys(content).length > 0) {
        this.applyContent({ ...this.defaultConfig, ...content });
        if (autoOpen) {
            this.open(content);
        }
    } else {
        this.applyContent(this.defaultConfig);
    }
}

ConfirmModal.readDatasetOptions = function readDatasetOptions(root) {
    if (!root) return { content: null, autoOpen: false };
    const {
        modalTitle,
        modalDescription,
        modalCancelLabel,
        modalConfirmLabel,
        modalAutoOpen,
    } = root.dataset ?? {};

    const content = {};
    if (modalTitle) content.title = modalTitle;
    if (modalDescription) content.description = modalDescription;
    if (modalCancelLabel) content.cancelLabel = modalCancelLabel;
    if (modalConfirmLabel) content.confirmLabel = modalConfirmLabel;

    return {
        content,
        autoOpen: modalAutoOpen === 'true',
    };
};

ConfirmModal.prototype.open = function open(options = {}) {
    if (!this.root) return;
    this.currentConfig = { ...this.defaultConfig, ...options };
    this.applyContent(this.currentConfig);
    this.currentHandlers.onConfirm = typeof options.onConfirm === 'function' ? options.onConfirm : null;
    this.currentHandlers.onCancel = typeof options.onCancel === 'function' ? options.onCancel : null;
    this.root.classList.remove('is-hidden');
    document.addEventListener('keydown', this.handleKeydown);
    window.setTimeout(() => {
        this.confirmBtn?.focus();
    }, 0);
};

ConfirmModal.prototype.close = function close() {
    if (!this.root) return;
    this.root.classList.add('is-hidden');
    document.removeEventListener('keydown', this.handleKeydown);
};

ConfirmModal.prototype.applyContent = function applyContent(config) {
    if (!this.root || !config) return;
    if (this.titleEl) this.titleEl.textContent = config.title ?? this.defaultConfig.title;
    if (this.descriptionEl) this.descriptionEl.textContent = config.description ?? '';
    if (this.cancelBtn) this.cancelBtn.textContent = config.cancelLabel ?? this.defaultConfig.cancelLabel;
    if (this.confirmBtn) this.confirmBtn.textContent = config.confirmLabel ?? this.defaultConfig.confirmLabel;
};

ConfirmModal.prototype.handleConfirm = function handleConfirm() {
    if (typeof this.currentHandlers.onConfirm === 'function') {
        this.currentHandlers.onConfirm();
    }
    this.close();
};

ConfirmModal.prototype.handleCancel = function handleCancel() {
    if (typeof this.currentHandlers.onCancel === 'function') {
        this.currentHandlers.onCancel();
    }
    this.close();
};

ConfirmModal.prototype.handleBackdropClick = function handleBackdropClick(event) {
    if (event.target === this.root) {
        this.handleCancel();
    }
};

ConfirmModal.prototype.handleKeydown = function handleKeydown(event) {
    if (event.key === 'Escape') {
        this.handleCancel();
    }
};

const modalRoot = document.querySelector('[data-modal]');
const confirmModal = modalRoot ? new ConfirmModal(modalRoot) : null;

if (typeof window !== 'undefined') {
    window.confirmModal = confirmModal;
}

export { ConfirmModal, confirmModal };
