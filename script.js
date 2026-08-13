const createButton = ({
  text = 'Button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  type = 'button',
  onClick,
  ariaLabel = ''
} = {}) => {
  const button = document.createElement('button');
  button.type = type;
  button.className = `ui-btn ui-btn--${variant} ui-btn--${size}`;
  button.textContent = text;

  if (disabled) {
    button.disabled = true;
  }

  if (ariaLabel) {
    button.setAttribute('aria-label', ariaLabel);
  }

  if (typeof onClick === 'function') {
    button.addEventListener('click', onClick);
  }

  return button;
};

const createCard = ({
  title = '',
  eyebrow = '',
  body = '',
  imageUrl = '',
  tags = [],
  actions = []
} = {}) => {
  const card = document.createElement('article');
  card.className = 'ui-card';

  if (imageUrl) {
    const image = document.createElement('div');
    image.className = 'ui-card__image';
    image.style.backgroundImage = `url('${imageUrl}')`;
    card.appendChild(image);
  }

  const content = document.createElement('div');
  content.className = 'ui-card__content';

  if (eyebrow) {
    const eyebrowEl = document.createElement('p');
    eyebrowEl.className = 'ui-card__eyebrow';
    eyebrowEl.textContent = eyebrow;
    content.appendChild(eyebrowEl);
  }

  if (title) {
    const titleEl = document.createElement('h3');
    titleEl.className = 'ui-card__title';
    titleEl.textContent = title;
    content.appendChild(titleEl);
  }

  if (body) {
    const bodyEl = document.createElement('p');
    bodyEl.className = 'ui-card__body';
    bodyEl.textContent = body;
    content.appendChild(bodyEl);
  }

  card.appendChild(content);

  if (tags.length) {
    const tagWrap = document.createElement('div');
    tagWrap.className = 'ui-card__tags';
    tags.forEach((tag) => {
      const tagEl = document.createElement('span');
      tagEl.className = 'ui-card__tag';
      tagEl.textContent = tag;
      tagWrap.appendChild(tagEl);
    });
    card.appendChild(tagWrap);
  }

  if (actions.length) {
    const footer = document.createElement('div');
    footer.className = 'ui-card__footer';
    actions.forEach((action) => {
      if (action instanceof HTMLElement) {
        footer.appendChild(action);
      } else if (action && typeof action === 'object') {
        const button = createButton(action);
        footer.appendChild(button);
      }
    });
    card.appendChild(footer);
  }

  return card;
};

const createModal = ({
  title = 'Modal title',
  content = 'This is a modal body.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
  size = 'md',
  onConfirm,
  onCancel,
  closable = true,
  openOnInit = false
} = {}) => {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const modal = document.createElement('div');
  modal.className = `ui-modal ui-modal--${size}`;

  const header = document.createElement('div');
  header.className = 'ui-modal__header';

  const titleEl = document.createElement('h3');
  titleEl.className = 'ui-modal__title';
  titleEl.textContent = title;

  header.appendChild(titleEl);

  if (closable) {
    const closeButton = createButton({
      text: '×',
      variant: 'ghost',
      size: 'sm',
      ariaLabel: 'Close modal',
      onClick: () => modalApi.close()
    });
    closeButton.classList.add('ui-modal__close');
    header.appendChild(closeButton);
  }

  const body = document.createElement('div');
  body.className = 'ui-modal__body';

  if (typeof content === 'string') {
    body.innerHTML = content;
  } else if (content instanceof HTMLElement) {
    body.appendChild(content);
  }

  const footer = document.createElement('div');
  footer.className = 'ui-modal__footer';

  const cancelButton = createButton({
    text: cancelText,
    variant: 'ghost',
    size: 'md',
    onClick: () => {
      if (typeof onCancel === 'function') onCancel();
      modalApi.close();
    }
  });

  const confirmButton = createButton({
    text: confirmText,
    variant: variant === 'danger' ? 'danger' : 'primary',
    size: 'md',
    onClick: () => {
      if (typeof onConfirm === 'function') onConfirm();
      modalApi.close();
    }
  });

  footer.append(cancelButton, confirmButton);
  modal.append(header, body, footer);
  overlay.appendChild(modal);

  const open = () => {
    overlay.classList.add('is-open');
    document.body.classList.add('modal-open');
  };

  const close = () => {
    overlay.classList.remove('is-open');
    document.body.classList.remove('modal-open');
  };

  const destroy = () => {
    overlay.remove();
  };

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      close();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('is-open')) {
      close();
    }
  });

  const modalApi = { element: overlay, open, close, destroy };

  if (openOnInit) {
    open();
  }

  return modalApi;
};

const toastStack = {
  container: null,
  stack: []
};

const ensureToastStack = () => {
  if (!toastStack.container) {
    const container = document.createElement('div');
    container.className = 'toast-stack';
    document.body.appendChild(container);
    toastStack.container = container;
  }
  return toastStack.container;
};

const createToast = ({
  title = 'Notification',
  message = '',
  variant = 'info',
  duration = 4000,
  onClose
} = {}) => {
  const toast = document.createElement('div');
  toast.className = `toast toast--${variant}`;

  const content = document.createElement('div');
  content.className = 'toast__content';

  const icon = document.createElement('div');
  icon.className = 'toast__icon';
  icon.textContent = variant === 'success' ? '✓' : variant === 'warning' ? '!' : variant === 'danger' ? '×' : 'i';

  const copy = document.createElement('div');
  copy.className = 'toast__copy';

  const toastTitle = document.createElement('p');
  toastTitle.className = 'toast__title';
  toastTitle.textContent = title;

  const toastMessage = document.createElement('p');
  toastMessage.className = 'toast__message';
  toastMessage.textContent = message;

  copy.append(toastTitle, toastMessage);

  const dismissButton = createButton({
    text: '×',
    variant: 'ghost',
    size: 'sm',
    ariaLabel: 'Dismiss notification',
    onClick: () => dismissToast()
  });
  dismissButton.classList.add('toast__dismiss');

  content.append(icon, copy, dismissButton);
  toast.appendChild(content);

  const dismissToast = () => {
    toast.classList.remove('is-visible');
    setTimeout(() => {
      toast.remove();
      toastStack.stack = toastStack.stack.filter((t) => t !== toast);
      if (typeof onClose === 'function') onClose();
    }, 220);
  };

  toast.show = () => {
    const container = ensureToastStack();
    toastStack.stack.push(toast);
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-visible'));

    if (duration > 0) {
      setTimeout(() => dismissToast(), duration);
    }

    return toast;
  };

  toast.dismiss = dismissToast;
  return toast;
};

const showToast = (config) => {
  const toast = createToast(config);
  return toast.show();
};

const demoButtons = () => {
  const container = document.getElementById('button-demo');

  const buttons = [
    { text: 'Primary', variant: 'primary', size: 'md' },
    { text: 'Secondary', variant: 'secondary', size: 'md' },
    { text: 'Success', variant: 'success', size: 'md' },
    { text: 'Warning', variant: 'warning', size: 'md' },
    { text: 'Danger', variant: 'danger', size: 'md' },
    { text: 'Ghost', variant: 'ghost', size: 'md' },
    { text: 'Outline', variant: 'outline', size: 'lg' }
  ];

  buttons.forEach((buttonConfig) => {
    const el = createButton({
      ...buttonConfig,
      onClick: () => alert(`${buttonConfig.text} clicked`)
    });
    container.appendChild(el);
  });
};

const demoCards = () => {
  const container = document.getElementById('card-demo');

  const cards = [
    {
      title: 'Product Launch',
      eyebrow: 'Marketing',
      body: 'Coordinate assets, release notes, and campaign timing for your next product story.',
      imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      tags: ['UI', 'Launch', 'Growth'],
      actions: [
        { text: 'View', variant: 'outline', size: 'sm' },
        { text: 'Share', variant: 'primary', size: 'sm' }
      ]
    },
    {
      title: 'Team Feedback',
      eyebrow: 'Operations',
      body: 'Collect sprint insights and keep feedback loops moving without disrupting delivery.',
      tags: ['Survey', 'Ops', 'Pulse'],
      actions: [
        { text: 'Review', variant: 'secondary', size: 'sm' }
      ]
    },
    {
      title: 'Analytics Suite',
      eyebrow: 'Data',
      body: 'Turn raw metrics into a better story with dashboards, comparisons, and alerts.',
      imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
      tags: ['Dashboards', 'Insights'],
      actions: [
        { text: 'Open', variant: 'success', size: 'sm' },
        { text: 'Report', variant: 'ghost', size: 'sm' }
      ]
    }
  ];

  cards.forEach((config) => {
    container.appendChild(createCard(config));
  });
};

const demoModals = () => {
  const container = document.getElementById('modal-demo');

  const firstModal = createModal({
    title: 'Profile settings',
    content: 'Update your details, notifications, and workspace preferences to match your team workflow.',
    confirmText: 'Save changes',
    cancelText: 'Cancel',
    size: 'md'
  });

  const dangerModal = createModal({
    title: 'Delete workspace',
    content: 'This action is permanent and cannot be undone. Archive important data before continuing.',
    confirmText: 'Delete now',
    cancelText: 'Keep workspace',
    variant: 'danger',
    size: 'sm',
    onConfirm: () => showToast({ title: 'Workspace deleted', message: 'The workspace was removed successfully.', variant: 'danger', duration: 4000 })
  });

  document.body.append(firstModal.element, dangerModal.element);

  const openPrimary = createButton({
    text: 'Open settings modal',
    variant: 'primary',
    size: 'md',
    onClick: () => firstModal.open()
  });

  const openDanger = createButton({
    text: 'Open danger modal',
    variant: 'danger',
    size: 'md',
    onClick: () => dangerModal.open()
  });

  container.append(openPrimary, openDanger);
};

const demoToasts = () => {
  const container = document.getElementById('toast-demo');

  const showInfo = createButton({
    text: 'Info toast',
    variant: 'primary',
    size: 'md',
    onClick: () => showToast({ title: 'Updated', message: 'Your dashboard synced with the latest data.', variant: 'info', duration: 3500 })
  });

  const showSuccess = createButton({
    text: 'Success toast',
    variant: 'success',
    size: 'md',
    onClick: () => showToast({ title: 'Saved', message: 'Your changes were sent to the server.', variant: 'success', duration: 3200 })
  });

  const showWarning = createButton({
    text: 'Warning toast',
    variant: 'warning',
    size: 'md',
    onClick: () => showToast({ title: 'Heads up', message: 'Your trial is about to expire in 2 days.', variant: 'warning', duration: 4500 })
  });

  const showStacked = createButton({
    text: 'Stack toasts',
    variant: 'danger',
    size: 'md',
    onClick: () => {
      showToast({ title: 'First message', message: 'This is the first toast in the stack.', variant: 'info', duration: 3500 });
      showToast({ title: 'Second message', message: 'This is the second toast in the stack.', variant: 'success', duration: 4000 });
      showToast({ title: 'Third message', message: 'This is the third toast in the stack.', variant: 'warning', duration: 5000 });
    }
  });

  container.append(showInfo, showSuccess, showWarning, showStacked);
};

const initializeDemo = () => {
  demoButtons();
  demoCards();
  demoModals();
  demoToasts();
};

document.addEventListener('DOMContentLoaded', initializeDemo);
