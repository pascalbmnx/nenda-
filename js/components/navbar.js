import { t } from '../data/i18n.js';
import { StorageService } from '../services/storage.js';
import { icon } from './icons.js';
import { escapeHtml, openModal } from './notifications.js';

export function renderNavbar(state, handlers) {
  const header = document.getElementById('app-navbar');
  const mobileNav = document.getElementById('app-mobile-nav');
  if (!header || !mobileNav) return;

  const { currentPath, lang, theme, pwaInstallable, isIOS, isStandalone } = state;
  const notifications = StorageService.getNotifications();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const profile = StorageService.getProfile();

  const navItems = [
    { path: '/', label: t('navHome', lang) },
    { path: '/search', label: t('navFindBuses', lang) },
    { path: '/routes', label: t('navPopularRoutes', lang) },
    { path: '/tickets', label: t('navMyTickets', lang) },
    { path: '/tracking', label: t('navTrackJourney', lang) },
    { path: '/help', label: t('navHelp', lang) }
  ];

  const showInstallBtn = !isStandalone && (pwaInstallable || isIOS);

  header.innerHTML = `
    <div class="container header-inner">
      <a href="#/" class="brand-link" data-nav="/">
        <span class="brand-mark">${icon('bus', 18)}</span>
        <span>${t('brand', lang)}</span>
      </a>

      <nav class="desktop-nav" aria-label="Main Navigation">
        ${navItems
          .map(
            (item) => `
          <a
            href="#${item.path}"
            class="nav-link ${currentPath === item.path ? 'is-active' : ''}"
            data-nav="${item.path}"
          >${escapeHtml(item.label)}</a>
        `
          )
          .join('')}
      </nav>

      <div class="header-actions">
        ${
          showInstallBtn
            ? `<button type="button" id="pwa-install-btn" class="btn btn-outline btn-sm desktop-only-action">
                ${icon('download', 14)} ${t('installApp', lang)}
              </button>`
            : ''
        }

        <button
          type="button"
          id="lang-toggle-btn"
          class="icon-btn lang-btn"
          aria-label="Switch Language"
          title="English / Kiswahili"
        >
          ${icon('globe', 16)}
          <span>${lang.toUpperCase()}</span>
        </button>

        <button
          type="button"
          id="theme-toggle-btn"
          class="icon-btn"
          aria-label="Toggle Light and Dark Theme"
          title="${theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}"
        >
          ${icon(theme === 'dark' ? 'sun' : 'moon', 18)}
        </button>

        <div class="popover-wrap">
          <button
            type="button"
            id="notif-toggle-btn"
            class="icon-btn"
            aria-label="Notifications"
            aria-expanded="false"
          >
            ${icon('bell', 18)}
            ${unreadCount > 0 ? `<span class="notif-count tabular-nums">${unreadCount}</span>` : ''}
          </button>
          <div id="notif-popover" class="popover-panel" hidden>
            <div class="popover-header">
              <strong style="font-size:0.9rem;">Notifications</strong>
              <button type="button" id="mark-notifs-read" style="font-size:0.78rem;color:var(--accent-primary);font-weight:600;">
                Mark all read
              </button>
            </div>
            <div class="popover-list">
              ${notifications
                .map(
                  (n) => `
                <div class="popover-item ${n.read ? '' : 'is-unread'}">
                  <span class="popover-item-title">${escapeHtml(lang === 'sw' && n.titleSw ? n.titleSw : n.title)}</span>
                  <span style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(lang === 'sw' && n.bodySw ? n.bodySw : n.body)}</span>
                  <span class="popover-item-meta">${escapeHtml(n.time)}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="popover-wrap desktop-only-action">
          <button
            type="button"
            id="profile-toggle-btn"
            class="icon-btn"
            aria-label="Account Menu"
            aria-expanded="false"
            title="${escapeHtml(profile.fullName)}"
          >
            ${icon('user', 18)}
          </button>
          <div id="profile-popover" class="popover-panel" style="width:240px;" hidden>
            <div class="popover-header">
              <div>
                <div style="font-weight:700;font-size:0.9rem;">${escapeHtml(profile.fullName)}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(profile.phone)}</div>
              </div>
            </div>
            <div class="popover-list">
              <a href="#/profile" class="popover-item" data-nav="/profile">
                <span class="popover-item-title">${t('navProfile', lang)} & Dashboard</span>
              </a>
              <a href="#/tickets" class="popover-item" data-nav="/tickets">
                <span class="popover-item-title">${t('navMyTickets', lang)}</span>
              </a>
              <a href="#/tracking" class="popover-item" data-nav="/tracking">
                <span class="popover-item-title">${t('navTrackJourney', lang)}</span>
              </a>
              <a href="#/help" class="popover-item" data-nav="/help">
                <span class="popover-item-title">${t('navHelp', lang)}</span>
              </a>
            </div>
          </div>
        </div>

        <a href="#/search" class="btn btn-primary btn-sm desktop-only-action" data-nav="/search">
          ${t('navBookNow', lang)}
        </a>

        <button
          type="button"
          id="mobile-drawer-btn"
          class="icon-btn"
          style="display:none;"
          aria-label="Open menu"
        >
          ${icon('menu', 20)}
        </button>
      </div>
    </div>
  `;

  // Show mobile hamburger only under 960px via inline check or CSS class
  const mobileMenuBtn = header.querySelector('#mobile-drawer-btn');
  if (mobileMenuBtn && window.innerWidth <= 960) {
    mobileMenuBtn.style.display = 'inline-flex';
  }

  const mobileTabs = [
    { path: '/', icon: 'home', label: t('navHome', lang) },
    { path: '/search', icon: 'search', label: t('mobileSearch', lang) },
    { path: '/tickets', icon: 'ticket', label: t('mobileTickets', lang) },
    { path: '/tracking', icon: 'map', label: t('mobileTracking', lang) },
    { path: '/profile', icon: 'user', label: t('navProfile', lang) }
  ];

  mobileNav.innerHTML = mobileTabs
    .map(
      (tab) => `
    <a
      href="#${tab.path}"
      class="mobile-tab-btn ${currentPath === tab.path ? 'is-active' : ''}"
      data-nav="${tab.path}"
    >
      ${icon(tab.icon, 20)}
      <span>${escapeHtml(tab.label)}</span>
    </a>
  `
    )
    .join('');

  // Bind navigation & toggles
  const closePopovers = () => {
    header.querySelector('#notif-popover')?.setAttribute('hidden', '');
    header.querySelector('#profile-popover')?.setAttribute('hidden', '');
    header.querySelector('#notif-toggle-btn')?.setAttribute('aria-expanded', 'false');
    header.querySelector('#profile-toggle-btn')?.setAttribute('aria-expanded', 'false');
  };

  header.querySelector('#lang-toggle-btn')?.addEventListener('click', handlers.onToggleLang);
  header.querySelector('#theme-toggle-btn')?.addEventListener('click', handlers.onToggleTheme);

  const installBtn = header.querySelector('#pwa-install-btn');
  installBtn?.addEventListener('click', () => {
    if (isIOS) {
      openModal({
        title: 'Install NENDA on iPhone / iPad',
        bodyHtml: `
          <p style="margin-bottom:12px;">1. Tap the <strong>Share</strong> icon in Safari's toolbar.</p>
          <p>2. Scroll down and select <strong>Add to Home Screen</strong> for offline boarding pass access.</p>
        `
      });
    } else {
      handlers.onInstallPwa();
    }
  });

  header.querySelector('#notif-toggle-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const panel = header.querySelector('#notif-popover');
    const isHidden = panel.hasAttribute('hidden');
    closePopovers();
    if (isHidden) {
      panel.removeAttribute('hidden');
      e.currentTarget.setAttribute('aria-expanded', 'true');
    }
  });

  header.querySelector('#profile-toggle-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const panel = header.querySelector('#profile-popover');
    const isHidden = panel.hasAttribute('hidden');
    closePopovers();
    if (isHidden) {
      panel.removeAttribute('hidden');
      e.currentTarget.setAttribute('aria-expanded', 'true');
    }
  });

  header.querySelector('#mark-notifs-read')?.addEventListener('click', () => {
    StorageService.markAllNotificationsRead();
    renderNavbar(state, handlers);
  });

  mobileMenuBtn?.addEventListener('click', () => {
    const drawerRoot = document.getElementById('app-drawer-root');
    if (!drawerRoot) return;
    drawerRoot.setAttribute('aria-hidden', 'false');
    drawerRoot.innerHTML = `
      <div class="drawer-panel" role="dialog" aria-label="Mobile Navigation Drawer">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <strong style="font-size:1.15rem;">NENDA</strong>
          <button type="button" id="close-drawer-btn" class="icon-btn" aria-label="Close Menu">${icon('close', 20)}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${navItems
            .map(
              (item) => `
            <a href="#${item.path}" class="popover-item ${currentPath === item.path ? 'is-unread' : ''}" data-nav="${item.path}">
              <span class="popover-item-title">${escapeHtml(item.label)}</span>
            </a>
          `
            )
            .join('')}
          <a href="#/profile" class="popover-item ${currentPath === '/profile' ? 'is-unread' : ''}" data-nav="/profile">
            <span class="popover-item-title">${t('navProfile', lang)}</span>
          </a>
        </div>
        ${
          showInstallBtn
            ? `<button type="button" id="drawer-install-btn" class="btn btn-primary" style="margin-top:auto;">
                ${icon('download', 16)} ${t('installApp', lang)}
              </button>`
            : ''
        }
      </div>
    `;

    const closeDrawer = () => {
      drawerRoot.setAttribute('aria-hidden', 'true');
      drawerRoot.innerHTML = '';
    };

    drawerRoot.querySelector('#close-drawer-btn')?.addEventListener('click', closeDrawer);
    drawerRoot.onclick = (ev) => {
      if (ev.target === drawerRoot) closeDrawer();
    };
    drawerRoot.querySelectorAll('[data-nav]').forEach((a) => {
      a.addEventListener('click', closeDrawer);
    });
    drawerRoot.querySelector('#drawer-install-btn')?.addEventListener('click', () => {
      closeDrawer();
      handlers.onInstallPwa();
    });
  });

  document.addEventListener('click', closePopovers, { once: true });
}
