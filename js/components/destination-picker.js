import { DESTINATIONS } from '../data/destinations.js';
import { openModal, escapeHtml } from './notifications.js';
import { icon } from './icons.js';

export function openDestinationPicker({ title, selectedId, excludeId, onSelect }) {
  const renderList = (query = '') => {
    const q = query.trim().toLowerCase();
    const filtered = DESTINATIONS.filter((d) => {
      if (d.id === excludeId) return false;
      if (!q) return true;
      return (
        d.city.toLowerCase().includes(q) ||
        d.terminal.toLowerCase().includes(q) ||
        d.secondaryTerminal.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      return `<p style="padding:20px;text-align:center;color:var(--text-muted);">No Tanzanian city or terminal matches "${escapeHtml(query)}".</p>`;
    }

    return filtered
      .map((d) => {
        const active = d.id === selectedId;
        return `
          <button
            type="button"
            class="popover-item ${active ? 'is-unread' : ''}"
            data-dest-pick="${d.id}"
            style="width:100%;display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:12px;border:1px solid ${active ? 'var(--accent-primary)' : 'var(--border-hairline)'};"
          >
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:0.95rem;color:var(--text-primary);">
                ${escapeHtml(d.city)} <span class="mono" style="font-size:0.78rem;color:var(--text-muted);font-weight:500;">${d.code}</span>
              </div>
              <div style="font-size:0.78rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${escapeHtml(d.terminal)} · ${escapeHtml(d.region)}
              </div>
            </div>
            <span class="mono" style="font-size:0.78rem;font-weight:600;color:var(--accent-primary);flex-shrink:0;">
              TZS ${d.startingFareTzs.toLocaleString('en-US')}+
            </span>
          </button>
        `;
      })
      .join('');
  };

  openModal({
    title,
    bodyHtml: `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="position:relative;">
          <input
            type="search"
            id="dest-picker-search"
            class="input-control"
            placeholder="Search city or terminal (e.g. Magufuli, Nanenane, Arusha, Nyegezi)..."
            autocomplete="off"
          />
        </div>
        <div id="dest-picker-list" style="display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto;">
          ${renderList('')}
        </div>
      </div>
    `,
    onMount(root, close) {
      const input = root.querySelector('#dest-picker-search');
      const list = root.querySelector('#dest-picker-list');

      const bindItems = () => {
        list.querySelectorAll('[data-dest-pick]').forEach((btn) => {
          btn.addEventListener('click', () => {
            onSelect(btn.dataset.destPick);
            close();
          });
        });
      };

      bindItems();
      setTimeout(() => input?.focus(), 60);

      input?.addEventListener('input', (e) => {
        list.innerHTML = renderList(e.target.value);
        bindItems();
      });
    }
  });
}
