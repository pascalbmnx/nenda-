import { DESTINATIONS, getDestinationById } from '../data/destinations.js';
import { BUS_CATEGORIES } from '../data/buses.js';
import { POPULAR_ROUTES, formatDuration, getRouteMetadata } from '../data/routes.js';
import { BookingService } from '../services/booking.js';
import { StorageService } from '../services/storage.js';
import { icon } from '../components/icons.js';
import { escapeHtml, showToast } from '../components/notifications.js';

export function renderRoutesPage(ctx) {
  const { navigate } = ctx;
  const savedIds = StorageService.getSavedDestinations();
  const todayStr = new Date().toISOString().split('T')[0];

  const html = `
    <section class="section-tight">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">National Intercity Network</div>
            <h1 class="section-title">Popular Routes &amp; Tanzanian Destinations</h1>
            <p class="section-subtitle">
              Browse 18 Tanzanian hubs, calculate instant fares across coach classes, and launch a route search in one tap.
            </p>
          </div>
        </div>

        <!-- Instant Fare Calculator -->
        <div class="surface-card" style="padding:24px;margin-bottom:32px;">
          <h2 style="font-size:1.2rem;margin-bottom:4px;">Instant Fare Calculator</h2>
          <p style="font-size:0.86rem;margin-bottom:18px;">Estimate ticket subtotal, service fee, and total in TZS before booking.</p>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr 0.7fr;gap:12px;align-items:end;">
            <div class="field-group">
              <label class="field-label" for="calc-from">From</label>
              <select id="calc-from" class="select-control">
                ${DESTINATIONS.map((d) => `<option value="${d.id}" ${d.id === 'dar' ? 'selected' : ''}>${escapeHtml(d.city)}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="calc-to">To</label>
              <select id="calc-to" class="select-control">
                ${DESTINATIONS.map((d) => `<option value="${d.id}" ${d.id === 'arusha' ? 'selected' : ''}>${escapeHtml(d.city)}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="calc-class">Coach Class</label>
              <select id="calc-class" class="select-control">
                ${BUS_CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="calc-pax">Passengers</label>
              <input type="number" id="calc-pax" class="input-control tabular-nums" min="1" max="10" value="1" />
            </div>
          </div>

          <div id="calc-output" style="margin-top:18px;padding:16px;border-radius:12px;background:var(--bg-surface-subtle);display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between;"></div>
        </div>

        <!-- Popular Corridors Grid -->
        <h2 style="font-size:1.35rem;margin-bottom:16px;">Top Intercity Corridors</h2>
        <div class="grid-3" style="margin-bottom:44px;">
          ${POPULAR_ROUTES.map((r) => {
            const f = getDestinationById(r.from);
            const to = getDestinationById(r.to);
            return `
              <article class="surface-card-interactive" style="padding:20px;display:flex;flex-direction:column;gap:12px;">
                <div class="meta-line">
                  <span class="tabular-nums">${r.distanceKm} km</span>
                  <span class="meta-sep">·</span>
                  <span class="tabular-nums">${formatDuration(r.durationMin)}</span>
                  <span class="meta-sep">·</span>
                  <span>${escapeHtml(r.frequency)}</span>
                </div>
                <h3 style="font-size:1.15rem;">${escapeHtml(f.city)} → ${escapeHtml(to.city)}</h3>
                <div style="font-size:0.82rem;color:var(--text-muted);">
                  ${escapeHtml(f.terminal)} → ${escapeHtml(to.terminal)}
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid var(--border-hairline);">
                  <strong class="mono" style="color:var(--accent-primary);">${BookingService.formatTzs(r.baseFareTzs)}</strong>
                  <button type="button" class="btn btn-primary btn-sm" data-launch-from="${r.from}" data-launch-to="${r.to}">
                    Search ${icon('arrowRight', 14)}
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <!-- All 18 Tanzanian Cities & Terminals -->
        <h2 style="font-size:1.35rem;margin-bottom:16px;">All 18 Tanzanian Cities &amp; Terminals</h2>
        <div class="grid-3">
          ${DESTINATIONS.map((d) => {
            const isSaved = savedIds.includes(d.id);
            return `
              <article class="surface-card" style="padding:20px;display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <h3 style="font-size:1.1rem;">${escapeHtml(d.city)} <span class="mono" style="font-size:0.8rem;color:var(--text-muted);">${d.code}</span></h3>
                  <button type="button" class="icon-btn" data-save-dest="${d.id}" aria-label="Save ${escapeHtml(d.city)}" title="Save destination">
                    ${icon('heart', 17)}
                  </button>
                </div>
                <div class="meta-line">
                  <span>${escapeHtml(d.region)}</span>
                  <span class="meta-sep">·</span>
                  <span class="mono">${BookingService.formatTzs(d.startingFareTzs)}+</span>
                </div>
                <p style="font-size:0.85rem;"><strong>Main:</strong> ${escapeHtml(d.terminal)}</p>
                <p style="font-size:0.82rem;color:var(--text-muted);"><strong>Secondary:</strong> ${escapeHtml(d.secondaryTerminal)}</p>
                <span style="font-size:0.76rem;color:${isSaved ? 'var(--accent-primary)' : 'var(--text-muted)'};font-weight:600;" data-saved-label="${d.id}">
                  ${isSaved ? 'Saved in Profile' : 'Not saved'}
                </span>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  return {
    html,
    onMount(root) {
      const updateCalc = () => {
        const fromId = root.querySelector('#calc-from').value;
        const toId = root.querySelector('#calc-to').value;
        const classId = root.querySelector('#calc-class').value;
        const pax = Math.max(1, Math.min(10, Number(root.querySelector('#calc-pax').value || 1)));
        const out = root.querySelector('#calc-output');

        if (fromId === toId) {
          out.innerHTML = `<span style="color:var(--status-danger);font-weight:600;">Choose two different cities to calculate a fare.</span>`;
          return;
        }

        const meta = getRouteMetadata(fromId, toId);
        const cat = BUS_CATEGORIES.find((c) => c.id === classId) || BUS_CATEGORIES[0];
        const unitFare = Math.round((meta.baseFareTzs * cat.fareMultiplier) / 500) * 500;
        const seatsMock = Array.from({ length: pax }, (_, i) => ({ id: `${i + 1}A`, priceTzs: unitFare }));
        const fare = BookingService.calculateFare(seatsMock);

        out.innerHTML = `
          <div class="meta-line">
            <span>Distance: <strong class="tabular-nums">${meta.distanceKm} km</strong></span>
            <span class="meta-sep">·</span>
            <span>Est. Duration: <strong class="tabular-nums">${formatDuration(meta.durationMin)}</strong></span>
            <span class="meta-sep">·</span>
            <span>Subtotal: <strong class="mono">${BookingService.formatTzs(fare.ticketSubtotal)}</strong></span>
            <span class="meta-sep">·</span>
            <span>Service Fee: <strong class="mono">${BookingService.formatTzs(fare.serviceFee)}</strong></span>
          </div>
          <div style="display:flex;align-items:center;gap:14px;">
            <strong class="mono" style="font-size:1.25rem;color:var(--accent-primary);">${BookingService.formatTzs(fare.totalAmount)}</strong>
            <button type="button" id="calc-search-now" class="btn btn-primary btn-sm">Find Coaches</button>
          </div>
        `;

        out.querySelector('#calc-search-now')?.addEventListener('click', () => {
          ctx.updateSearchDraft({ fromId, toId, date: todayStr, passengers: pax });
          navigate('/search');
        });
      };

      ['#calc-from', '#calc-to', '#calc-class', '#calc-pax'].forEach((sel) => {
        root.querySelector(sel)?.addEventListener('change', updateCalc);
        root.querySelector(sel)?.addEventListener('input', updateCalc);
      });
      updateCalc();

      root.querySelectorAll('[data-launch-from]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.updateSearchDraft({ fromId: btn.dataset.launchFrom, toId: btn.dataset.launchTo, date: todayStr });
          StorageService.addRecentSearch({ fromId: btn.dataset.launchFrom, toId: btn.dataset.launchTo, date: todayStr, passengers: 1 });
          navigate('/search');
        });
      });

      root.querySelectorAll('[data-save-dest]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = StorageService.toggleSavedDestination(btn.dataset.saveDest);
          const isSaved = next.includes(btn.dataset.saveDest);
          const lbl = root.querySelector(`[data-saved-label="${btn.dataset.saveDest}"]`);
          if (lbl) {
            lbl.textContent = isSaved ? 'Saved in Profile' : 'Not saved';
            lbl.style.color = isSaved ? 'var(--accent-primary)' : 'var(--text-muted)';
          }
          showToast(isSaved ? 'Destination saved to your profile.' : 'Destination removed from saved list.', 'info');
        });
      });
    }
  };
}
