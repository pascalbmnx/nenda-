import { renderHomePage } from './pages/home.js';
import { renderSearchPage } from './pages/search.js';
import { renderBookingPage } from './pages/booking.js';
import { renderTicketsPage } from './pages/tickets.js';
import { renderTrackingPage } from './pages/tracking.js';
import { renderRoutesPage } from './pages/routes.js';
import { renderHelpPage } from './pages/help.js';
import { renderProfilePage } from './pages/profile.js';

const ROUTES = {
  '/': renderHomePage,
  '/search': renderSearchPage,
  '/booking': renderBookingPage,
  '/tickets': renderTicketsPage,
  '/tracking': renderTrackingPage,
  '/routes': renderRoutesPage,
  '/help': renderHelpPage,
  '/profile': renderProfilePage
};

export function parseHashLocation() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = ROUTES[pathPart] ? pathPart : '/';
  const params = new URLSearchParams(queryPart || '');
  return { path, params };
}

export function createRouter(getContext, onAfterRoute) {
  let activeCleanup = null;
  let revealObserver = null;

  const observeReveals = (root) => {
    if (revealObserver) {
      revealObserver.disconnect();
    }
    const items = root.querySelectorAll('.reveal-on-scroll');
    if (!items.length || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    items.forEach((el) => revealObserver.observe(el));
  };

  const renderCurrent = async () => {
    const main = document.getElementById('app-main');
    if (!main) return;

    if (typeof activeCleanup === 'function') {
      try {
        activeCleanup();
      } catch {
        // ignore cleanup errors
      }
      activeCleanup = null;
    }

    const { path, params } = parseHashLocation();
    const ctx = getContext(path, params);

    if (path === '/search' && params.get('from') && params.get('to')) {
      ctx.updateSearchDraft({
        fromId: params.get('from'),
        toId: params.get('to')
      });
    }

    const pageFactory = ROUTES[path] || renderHomePage;
    const { html, onMount } = pageFactory(ctx);

    main.classList.remove('page-enter');
    void main.offsetWidth;
    main.innerHTML = html;
    main.classList.add('page-enter');

    if (typeof onMount === 'function') {
      const cleanup = await onMount(main);
      if (typeof cleanup === 'function') {
        activeCleanup = cleanup;
      }
    }

    observeReveals(main);
    onAfterRoute(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigate = (path) => {
    const targetHash = `#${path.startsWith('/') ? path : `/${path}`}`;
    if (window.location.hash === targetHash) {
      renderCurrent();
    } else {
      window.location.hash = targetHash;
    }
  };

  window.addEventListener('hashchange', renderCurrent);

  return {
    renderCurrent,
    navigate
  };
}
