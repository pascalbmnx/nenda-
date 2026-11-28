import { t } from './data/i18n.js';
import { StorageService } from './services/storage.js';
import { renderNavbar } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { closeModal, showToast } from './components/notifications.js';
import { createRouter } from './router.js';

function getTomorrowIso() {
  const d = new Date(Date.now() + 86400000);
  return d.toISOString().split('T')[0];
}

const prefs = StorageService.getPrefs();

const appState = {
  currentPath: '/',
  lang: prefs.lang || 'en',
  theme: prefs.theme || 'light',
  searchDraft: {
    fromId: 'dar',
    toId: 'arusha',
    date: getTomorrowIso(),
    returnDate: '',
    passengers: 1
  },
  selectedSchedule: null,
  activeTicketRef: null,
  trackingRoute: {
    fromId: 'dar',
    toId: 'arusha'
  },
  deferredInstallPrompt: null,
  pwaInstallable: false,
  isStandalone:
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true,
  isIOS: /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase())
};

function applyTheme(theme) {
  appState.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#070D19' : '#0F172A');
  }
  StorageService.savePrefs({ theme });
}

function applyLang(lang) {
  appState.lang = lang;
  document.documentElement.lang = lang;
  StorageService.savePrefs({ lang });
}

function updateOnlineBanner() {
  const banner = document.getElementById('offline-banner');
  const textEl = document.getElementById('offline-banner-text');
  if (!banner || !textEl) return;
  textEl.textContent = t('offlineBanner', appState.lang);
  if (navigator.onLine) {
    banner.setAttribute('hidden', '');
  } else {
    banner.removeAttribute('hidden');
  }
}

let router = null;

function refreshChrome() {
  renderNavbar(appState, {
    onToggleTheme() {
      const next = appState.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      refreshChrome();
    },
    onToggleLang() {
      const next = appState.lang === 'en' ? 'sw' : 'en';
      applyLang(next);
      refreshChrome();
      router.renderCurrent();
    },
    async onInstallPwa() {
      if (!appState.deferredInstallPrompt) return;
      await appState.deferredInstallPrompt.prompt();
      const choice = await appState.deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        appState.pwaInstallable = false;
        appState.deferredInstallPrompt = null;
        showToast('NENDA installed for quick offline access.', 'success');
        refreshChrome();
      }
    }
  });
  renderFooter(appState.lang);
  updateOnlineBanner();
}

router = createRouter(
  (path) => {
    appState.currentPath = path;
    return {
      lang: appState.lang,
      theme: appState.theme,
      searchDraft: appState.searchDraft,
      selectedSchedule: appState.selectedSchedule,
      activeTicketRef: appState.activeTicketRef,
      trackingRoute: appState.trackingRoute,
      navigate(target) {
        closeModal();
        router.navigate(target);
      },
      updateSearchDraft(partial) {
        appState.searchDraft = { ...appState.searchDraft, ...partial };
      },
      setSelectedSchedule(schedule) {
        appState.selectedSchedule = schedule;
      },
      setActiveTicketRef(ref) {
        appState.activeTicketRef = ref;
      },
      setTrackingRoute(fromId, toId) {
        appState.trackingRoute = { fromId, toId };
      },
      setTheme(nextTheme) {
        applyTheme(nextTheme);
        refreshChrome();
      },
      setLang(nextLang) {
        applyLang(nextLang);
        refreshChrome();
        router.renderCurrent();
      },
      refreshChrome
    };
  },
  (activePath) => {
    appState.currentPath = activePath;
    refreshChrome();
  }
);

// Keyboard Escape closes modal or drawer
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    const drawerRoot = document.getElementById('app-drawer-root');
    if (drawerRoot && drawerRoot.getAttribute('aria-hidden') === 'false') {
      drawerRoot.setAttribute('aria-hidden', 'true');
      drawerRoot.innerHTML = '';
    }
  }
});

// PWA install prompt & connectivity events
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  appState.deferredInstallPrompt = e;
  appState.pwaInstallable = true;
  refreshChrome();
});

window.addEventListener('appinstalled', () => {
  appState.isStandalone = true;
  appState.pwaInstallable = false;
  appState.deferredInstallPrompt = null;
  refreshChrome();
});

window.addEventListener('online', updateOnlineBanner);
window.addEventListener('offline', updateOnlineBanner);

window.addEventListener('resize', () => {
  const btn = document.getElementById('mobile-drawer-btn');
  if (btn) {
    btn.style.display = window.innerWidth <= 960 ? 'inline-flex' : 'none';
  }
});

// Register Service Worker for Offline Ticket Access
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((err) => {
      console.warn('Service worker registration notice:', err);
    });
  });
}

// Initial Boot
applyTheme(appState.theme);
applyLang(appState.lang);
refreshChrome();
router.renderCurrent();
