import { icon } from './icons.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showToast(message, type = 'info', durationMs = 3600) {
  const root = document.getElementById('app-toast-root');
  if (!root) return;

  const toast = document.createElement('div');
  toast.className = `toast-item is-${type}`;
  toast.setAttribute('role', 'status');
  const iconName = type === 'success' ? 'check' : type === 'error' ? 'close' : 'bell';

  toast.innerHTML = `
    <span style="margin-top:2px;flex-shrink:0;color:${type === 'success' ? '#34D399' : type === 'error' ? '#F87171' : '#93C5FD'}">
      ${icon(iconName, 17)}
    </span>
    <span style="font-size:0.875rem;line-height:1.45;flex:1;">${escapeHtml(message)}</span>
  `;

  root.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, durationMs);
}

export function openModal({ title, bodyHtml, onMount, maxWidth = '560px' }) {
  const root = document.getElementById('app-modal-root');
  if (!root) return;

  root.innerHTML = `
    <div class="modal-dialog modal-animate" role="dialog" aria-modal="true" aria-labelledby="nenda-modal-title" style="max-width:${maxWidth}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--border-hairline);">
        <h3 id="nenda-modal-title" style="font-size:1.15rem;">${escapeHtml(title)}</h3>
        <button type="button" class="icon-btn" id="modal-close-btn" aria-label="Close modal">
          ${icon('close', 18)}
        </button>
      </div>
      <div id="nenda-modal-body">${bodyHtml}</div>
    </div>
  `;

  root.setAttribute('aria-hidden', 'false');

  const close = () => closeModal();
  root.querySelector('#modal-close-btn')?.addEventListener('click', close);
  root.onclick = (e) => {
    if (e.target === root) close();
  };

  if (typeof onMount === 'function') {
    onMount(root, close);
  }
}

export function closeModal() {
  const root = document.getElementById('app-modal-root');
  if (!root) return;
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}
