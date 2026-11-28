import { t } from '../data/i18n.js';

export function renderFooter(lang = 'en') {
  const footer = document.getElementById('app-footer');
  if (!footer) return;

  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div style="font-family:var(--font-display);font-size:1.3rem;font-weight:800;letter-spacing:-0.03em;">
            NENDA
          </div>
          <p style="margin-top:10px;font-size:0.9rem;max-width:36ch;">
            ${t('heroSubtitle', lang)}
          </p>
          <p style="margin-top:10px;font-size:0.78rem;color:var(--text-muted);">
            Frontend Demonstration Application · LocalStorage &amp; IndexedDB Persistence · No live financial transactions.
          </p>
        </div>

        <div>
          <h4 style="font-size:0.9rem;">Explore</h4>
          <div class="footer-links">
            <a href="#/" data-nav="/">${t('navHome', lang)}</a>
            <a href="#/search" data-nav="/search">${t('navFindBuses', lang)}</a>
            <a href="#/routes" data-nav="/routes">${t('navPopularRoutes', lang)}</a>
            <a href="#/tracking" data-nav="/tracking">${t('navTrackJourney', lang)}</a>
          </div>
        </div>

        <div>
          <h4 style="font-size:0.9rem;">Traveler Tools</h4>
          <div class="footer-links">
            <a href="#/tickets" data-nav="/tickets">${t('navMyTickets', lang)}</a>
            <a href="#/profile" data-nav="/profile">${t('navProfile', lang)}</a>
            <a href="#/help" data-nav="/help">${t('navHelp', lang)}</a>
          </div>
        </div>

        <div>
          <h4 style="font-size:0.9rem;">Major Hubs</h4>
          <div class="footer-links">
            <a href="#/search?from=dar&to=arusha">Dar es Salaam → Arusha</a>
            <a href="#/search?from=dar&to=dodoma">Dar es Salaam → Dodoma</a>
            <a href="#/search?from=dar&to=mwanza">Dar es Salaam → Mwanza</a>
            <a href="#/search?from=dar&to=mbeya">Dar es Salaam → Mbeya</a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <span>&copy; 2026 NENDA Tanzania Smart Mobility Demo.</span>
        <span>English &amp; Kiswahili · Offline PWA Ready</span>
      </div>
    </div>
  `;
}
