import { DESTINATIONS, getDestinationById } from '../data/destinations.js';
import { OPERATORS } from '../data/operators.js';
import { FAQS, TESTIMONIALS, TRAVEL_TIPS, formatDuration } from '../data/routes.js';
import { t } from '../data/i18n.js';
import { SearchService } from '../services/search.js';
import { StorageService } from '../services/storage.js';
import { BookingService } from '../services/booking.js';
import { renderAnimatedBusStage } from '../components/bus-animation.js';
import { openDestinationPicker } from '../components/destination-picker.js';
import { icon } from '../components/icons.js';
import { escapeHtml, showToast } from '../components/notifications.js';

export function renderHomePage(ctx) {
  const { lang, searchDraft, navigate } = ctx;
  const fromDest = getDestinationById(searchDraft.fromId);
  const toDest = getDestinationById(searchDraft.toId);
  const recentSearches = StorageService.getRecentSearches();
  const popularDests = DESTINATIONS.filter((d) => d.popular).slice(0, 6);
  const recommended = SearchService.getSmartRouteSuggestions();
  const todayStr = new Date().toISOString().split('T')[0];

  const html = `
    <section class="hero-section">
      <div class="container">
        <div class="hero-grid">
          <div>
            <div class="hero-kicker">${escapeHtml(t('heroKicker', lang))}</div>
            <h1 class="hero-headline">${escapeHtml(t('heroHeadline', lang))}</h1>
            <p class="hero-subtitle">${escapeHtml(t('heroSubtitle', lang))}</p>
            <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px;">
              <a href="#/routes" class="btn btn-primary" data-nav="/routes">
                ${t('viewAllRoutes', lang)} ${icon('arrowRight', 16)}
              </a>
              <a href="#/tracking" class="btn btn-outline" style="color:#ffffff;border-color:rgba(255,255,255,0.28);" data-nav="/tracking">
                ${t('navTrackJourney', lang)}
              </a>
            </div>
          </div>

          <div class="hero-visual-stage">
            <img
              src="/src/assets/images/hero_tanzania_coach_1795850006430.jpg"
              alt="Modern executive coach bus cruising across Tanzania with Mount Kilimanjaro in the distance"
              class="hero-photo"
              referrerpolicy="no-referrer"
            />
            ${renderAnimatedBusStage()}
          </div>
        </div>

        <!-- Booking Search Card -->
        <div class="search-card-wrap">
          <form id="home-search-form" novalidate>
            <div class="search-form-grid">
              <div class="field-group">
                <span class="field-label">${escapeHtml(t('fromLabel', lang))}</span>
                <button type="button" id="home-pick-from" class="picker-trigger" aria-label="Choose departure city">
                  <span style="min-width:0;">
                    <span class="picker-city" id="home-from-city">${escapeHtml(fromDest.city)}</span>
                    <span class="picker-terminal" id="home-from-terminal">${escapeHtml(fromDest.terminal)}</span>
                  </span>
                  ${icon('chevronDown', 16)}
                </button>
              </div>

              <div class="field-group" style="align-items:center;">
                <button type="button" id="home-swap-btn" class="swap-btn" title="${escapeHtml(t('swapTitle', lang))}" aria-label="${escapeHtml(t('swapTitle', lang))}">
                  ${icon('swap', 18)}
                </button>
              </div>

              <div class="field-group">
                <span class="field-label">${escapeHtml(t('toLabel', lang))}</span>
                <button type="button" id="home-pick-to" class="picker-trigger" aria-label="Choose arrival city">
                  <span style="min-width:0;">
                    <span class="picker-city" id="home-to-city">${escapeHtml(toDest.city)}</span>
                    <span class="picker-terminal" id="home-to-terminal">${escapeHtml(toDest.terminal)}</span>
                  </span>
                  ${icon('chevronDown', 16)}
                </button>
              </div>

              <div class="field-group">
                <label class="field-label" for="home-dep-date">${escapeHtml(t('departureDate', lang))}</label>
                <input
                  type="date"
                  id="home-dep-date"
                  class="input-control tabular-nums"
                  min="${todayStr}"
                  value="${escapeHtml(searchDraft.date)}"
                  required
                />
              </div>

              <div class="field-group">
                <label class="field-label" for="home-ret-date">${escapeHtml(t('returnDate', lang))}</label>
                <input
                  type="date"
                  id="home-ret-date"
                  class="input-control tabular-nums"
                  min="${todayStr}"
                  value="${escapeHtml(searchDraft.returnDate || '')}"
                />
              </div>

              <div class="field-group">
                <label class="field-label" for="home-passengers">${escapeHtml(t('passengersLabel', lang))}</label>
                <select id="home-passengers" class="select-control tabular-nums">
                  ${[1, 2, 3, 4, 5, 6]
                    .map(
                      (n) => `<option value="${n}" ${Number(searchDraft.passengers) === n ? 'selected' : ''}>${n} ${n === 1 ? 'Passenger' : 'Passengers'}</option>`
                    )
                    .join('')}
                </select>
              </div>

              <button type="submit" class="btn btn-primary btn-lg">
                ${icon('search', 17)} ${escapeHtml(t('searchBusesBtn', lang))}
              </button>
            </div>
          </form>

          ${
            recentSearches.length > 0
              ? `
            <div class="recent-searches-row">
              <span style="font-size:0.78rem;font-weight:600;color:var(--text-muted);">${escapeHtml(t('recentSearches', lang))}:</span>
              ${recentSearches
                .map((r) => {
                  const f = getDestinationById(r.fromId);
                  const to = getDestinationById(r.toId);
                  return `
                    <button type="button" class="recent-chip" data-recent-from="${r.fromId}" data-recent-to="${r.toId}" data-recent-date="${escapeHtml(r.date)}">
                      ${escapeHtml(f.city)} → ${escapeHtml(to.city)} · <span class="tabular-nums">${escapeHtml(r.date)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          `
              : ''
          }
        </div>
      </div>
    </section>

    <!-- Popular Destinations -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">18 Tanzanian Regions &amp; Terminals</div>
            <h2 class="section-title">${escapeHtml(t('popularDestinationsTitle', lang))}</h2>
            <p class="section-subtitle">${escapeHtml(t('popularDestinationsSubtitle', lang))}</p>
          </div>
          <a href="#/routes" class="btn btn-outline btn-sm" data-nav="/routes">
            ${escapeHtml(t('viewAllRoutes', lang))}
          </a>
        </div>

        <div class="grid-3">
          ${popularDests
            .map((dest) => {
              const desc = lang === 'sw' && dest.highlightSw ? dest.highlightSw : dest.highlight;
              return `
                <article class="surface-card-interactive dest-card reveal-on-scroll">
                  <div class="dest-media" style="background:linear-gradient(135deg, ${dest.palette[0]}, ${dest.palette[1]});">
                    ${
                      dest.image
                        ? `<img src="${dest.image}" alt="${escapeHtml(dest.city)}, Tanzania" loading="lazy" referrerpolicy="no-referrer" />`
                        : `<div class="dest-svg-fallback">
                            <span class="mono" style="font-size:0.8rem;opacity:0.75;">${dest.code} · ${escapeHtml(dest.region)}</span>
                            <strong style="font-size:1.5rem;">${escapeHtml(dest.city)}</strong>
                          </div>`
                    }
                  </div>
                  <div class="dest-body">
                    <div class="dest-title-row">
                      <h3 style="font-size:1.15rem;">${escapeHtml(dest.city)}</h3>
                      <span class="dest-price tabular-nums">${BookingService.formatTzs(dest.startingFareTzs)}+</span>
                    </div>
                    <div class="meta-line">
                      <span>${escapeHtml(dest.terminal)}</span>
                      <span class="meta-sep">·</span>
                      <span>${escapeHtml(dest.region)}</span>
                    </div>
                    <p style="font-size:0.88rem;flex:1;">${escapeHtml(desc)}</p>
                    <div style="padding-top:8px;">
                      <button type="button" class="btn btn-secondary btn-sm" data-quick-dest="${dest.id}">
                        Find Buses to ${escapeHtml(dest.city)} ${icon('arrowRight', 14)}
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </div>
    </section>

    <!-- Recommended Journeys -->
    <section class="section" style="background:var(--bg-surface-subtle);">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Smart Route Suggestions</div>
            <h2 class="section-title">${escapeHtml(t('recommendedJourneysTitle', lang))}</h2>
            <p class="section-subtitle">${escapeHtml(t('recommendedJourneysSubtitle', lang))}</p>
          </div>
        </div>

        <div class="grid-2">
          ${recommended
            .map(
              (route) => `
            <article class="surface-card-interactive reveal-on-scroll" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
              <div class="meta-line">
                <span>${escapeHtml(lang === 'sw' && route.reasonSw ? route.reasonSw : route.reason)}</span>
                <span class="meta-sep">·</span>
                <span>${escapeHtml(route.frequency)}</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;">
                <div>
                  <h3 style="font-size:1.25rem;">${escapeHtml(route.fromCity.city)} → ${escapeHtml(route.toCity.city)}</h3>
                  <div class="meta-line" style="margin-top:4px;">
                    <span class="tabular-nums">${route.distanceKm} km</span>
                    <span class="meta-sep">·</span>
                    <span class="tabular-nums">${formatDuration(route.durationMin)}</span>
                  </div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.75rem;color:var(--text-muted);">From</div>
                  <div class="mono" style="font-size:1.15rem;font-weight:700;color:var(--accent-primary);">
                    ${BookingService.formatTzs(route.baseFareTzs)}
                  </div>
                </div>
              </div>
              <div style="display:flex;gap:10px;justify-content:flex-end;">
                <button type="button" class="btn btn-primary btn-sm" data-rec-from="${route.from}" data-rec-to="${route.to}">
                  ${escapeHtml(t('searchBusesBtn', lang))}
                </button>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- Popular Operators -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Verified Fleet Standards</div>
            <h2 class="section-title">${escapeHtml(t('popularOperatorsTitle', lang))}</h2>
          </div>
        </div>

        <div class="grid-4">
          ${OPERATORS.map(
            (op) => `
            <article class="surface-card reveal-on-scroll" style="padding:20px;display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span style="width:40px;height:40px;border-radius:10px;background:${op.accentColor};color:#ffffff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-family:var(--font-display);font-size:0.85rem;">
                  ${op.badgeText}
                </span>
                <span class="mono" style="font-size:0.84rem;font-weight:700;">
                  ★ ${op.rating.toFixed(1)}
                </span>
              </div>
              <h3 style="font-size:1.05rem;">${escapeHtml(op.name)}</h3>
              <div class="meta-line">
                <span>${escapeHtml(op.headquarters)}</span>
                <span class="meta-sep">·</span>
                <span class="tabular-nums">${op.fleetSize} coaches</span>
                <span class="meta-sep">·</span>
                <span class="tabular-nums">${op.onTimeRate} on-time</span>
              </div>
              <p style="font-size:0.84rem;">${escapeHtml(op.summary)}</p>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- How Booking Works & Why NENDA -->
    <section class="section" style="background:var(--bg-surface-subtle);">
      <div class="container">
        <div class="grid-2" style="gap:48px;">
          <div>
            <div class="section-kicker">4-Step Experience</div>
            <h2 class="section-title">${escapeHtml(t('howItWorksTitle', lang))}</h2>
            <div style="display:flex;flex-direction:column;gap:16px;margin-top:24px;">
              ${[
                ['01. Search Route & Terminal', 'Choose from 18 Tanzanian cities and verified terminals such as Magufuli Mbezi Luis, Nanenane Dodoma, and Nyegezi.'],
                ['02. Pick Your Exact Cabin Seat', 'Inspect the 2+1 VIP or 2+2 Luxury top-view seat map with instant seat-by-seat TZS pricing.'],
                ['03. Passenger & Simulated Checkout', 'Validate Tanzanian mobile numbers and test M-Pesa, Airtel Money, Mixx by Yas, or HaloPesa in local demo mode.'],
                ['04. Offline Boarding Pass & Tracking', 'Download your QR PDF boarding pass to IndexedDB and follow the 8-stage animated journey simulation.']
              ]
                .map(
                  ([title, desc]) => `
                <div class="surface-card" style="padding:18px 20px;">
                  <h3 style="font-size:1rem;">${title}</h3>
                  <p style="font-size:0.875rem;margin-top:4px;">${desc}</p>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div>
            <div class="section-kicker">${escapeHtml(t('whyChooseTitle', lang))}</div>
            <h2 class="section-title">Designed for Reliable East African Travel</h2>
            <div class="surface-card" style="overflow:hidden;margin-top:24px;">
              <img
                src="/src/assets/images/bus_vip_interior_1795850008429.jpg"
                alt="VIP leather seating inside an intercity coach"
                style="width:100%;aspect-ratio:4/3;object-fit:cover;"
                loading="lazy"
                referrerpolicy="no-referrer"
              />
              <div style="padding:20px;">
                <div class="meta-line">
                  <span>Offline IndexedDB Vault</span>
                  <span class="meta-sep">·</span>
                  <span>English &amp; Kiswahili</span>
                  <span class="meta-sep">·</span>
                  <span>PDF &amp; QR Passes</span>
                </div>
                <p style="margin-top:8px;font-size:0.9rem;">
                  Built with accessible Material 3 surfaces, keyboard navigation, and zero backend dependencies so every ticket and preference works seamlessly offline.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials & Travel Tips -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Verified Workflows</div>
            <h2 class="section-title">${escapeHtml(t('testimonialsTitle', lang))}</h2>
          </div>
        </div>

        <div class="grid-3">
          ${TESTIMONIALS.map(
            (item) => `
            <article class="surface-card reveal-on-scroll" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
              <p style="font-size:0.94rem;color:var(--text-primary);flex:1;">"${escapeHtml(item.quote)}"</p>
              <div style="padding-top:12px;border-top:1px solid var(--border-hairline);">
                <div style="font-weight:700;font-size:0.92rem;">${escapeHtml(item.name)}</div>
                <div class="meta-line">
                  <span>${escapeHtml(item.role)}</span>
                  <span class="meta-sep">·</span>
                  <span>${escapeHtml(item.organization)}</span>
                </div>
                <div style="font-size:0.78rem;color:var(--accent-primary);font-weight:600;margin-top:3px;">
                  ${escapeHtml(item.route)}
                </div>
              </div>
            </article>
          `
          ).join('')}
        </div>

        <div style="margin-top:56px;">
          <h3 style="font-size:1.35rem;margin-bottom:20px;">${escapeHtml(t('travelTipsTitle', lang))}</h3>
          <div class="grid-3">
            ${TRAVEL_TIPS.map(
              (tip) => `
              <div class="surface-card" style="padding:20px;">
                <h4 style="font-size:1rem;">${escapeHtml(lang === 'sw' ? tip.titleSw : tip.title)}</h4>
                <p style="font-size:0.875rem;margin-top:6px;">${escapeHtml(lang === 'sw' ? tip.bodySw : tip.body)}</p>
              </div>
            `
            ).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <section class="section" style="background:var(--bg-surface-subtle);">
      <div class="container" style="max-width:860px;">
        <div class="section-header">
          <div>
            <div class="section-kicker">Transparency &amp; Demo Scope</div>
            <h2 class="section-title">${escapeHtml(t('faqTitle', lang))}</h2>
          </div>
          <a href="#/help" class="btn btn-outline btn-sm" data-nav="/help">Contact Support</a>
        </div>

        <div class="faq-list">
          ${FAQS.map(
            (faq, idx) => `
            <div class="faq-item">
              <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}" data-faq-toggle="${idx}">
                <span>${escapeHtml(lang === 'sw' ? faq.qSw : faq.q)}</span>
                ${icon('chevronDown', 18)}
              </button>
              <div class="faq-body" ${idx === 0 ? '' : 'hidden'}>
                ${escapeHtml(lang === 'sw' ? faq.aSw : faq.a)}
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;

  return {
    html,
    onMount(root) {
      let currentFrom = searchDraft.fromId;
      let currentTo = searchDraft.toId;

      const syncLabels = () => {
        const f = getDestinationById(currentFrom);
        const to = getDestinationById(currentTo);
        root.querySelector('#home-from-city').textContent = f.city;
        root.querySelector('#home-from-terminal').textContent = f.terminal;
        root.querySelector('#home-to-city').textContent = to.city;
        root.querySelector('#home-to-terminal').textContent = to.terminal;
      };

      root.querySelector('#home-pick-from')?.addEventListener('click', () => {
        openDestinationPicker({
          title: 'Select Departure City & Terminal',
          selectedId: currentFrom,
          excludeId: currentTo,
          onSelect(id) {
            currentFrom = id;
            syncLabels();
          }
        });
      });

      root.querySelector('#home-pick-to')?.addEventListener('click', () => {
        openDestinationPicker({
          title: 'Select Arrival City & Terminal',
          selectedId: currentTo,
          excludeId: currentFrom,
          onSelect(id) {
            currentTo = id;
            syncLabels();
          }
        });
      });

      root.querySelector('#home-swap-btn')?.addEventListener('click', (e) => {
        e.currentTarget.classList.toggle('is-rotated');
        const temp = currentFrom;
        currentFrom = currentTo;
        currentTo = temp;
        syncLabels();
      });

      root.querySelector('#home-search-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const date = root.querySelector('#home-dep-date').value || todayStr;
        const returnDate = root.querySelector('#home-ret-date').value || '';
        const passengers = Number(root.querySelector('#home-passengers').value || 1);

        if (currentFrom === currentTo) {
          showToast('Departure and arrival cities must be different.', 'error');
          return;
        }

        ctx.updateSearchDraft({ fromId: currentFrom, toId: currentTo, date, returnDate, passengers });
        StorageService.addRecentSearch({ fromId: currentFrom, toId: currentTo, date, passengers });
        navigate('/search');
      });

      root.querySelectorAll('[data-recent-from]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.updateSearchDraft({
            fromId: btn.dataset.recentFrom,
            toId: btn.dataset.recentTo,
            date: btn.dataset.recentDate || todayStr
          });
          navigate('/search');
        });
      });

      root.querySelectorAll('[data-quick-dest]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const toId = btn.dataset.quickDest;
          const fromId = toId === 'dar' ? 'arusha' : 'dar';
          ctx.updateSearchDraft({ fromId, toId, date: todayStr });
          StorageService.addRecentSearch({ fromId, toId, date: todayStr, passengers: 1 });
          navigate('/search');
        });
      });

      root.querySelectorAll('[data-rec-from]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.updateSearchDraft({
            fromId: btn.dataset.recFrom,
            toId: btn.dataset.recTo,
            date: todayStr
          });
          StorageService.addRecentSearch({ fromId: btn.dataset.recFrom, toId: btn.dataset.recTo, date: todayStr, passengers: 1 });
          navigate('/search');
        });
      });

      root.querySelectorAll('[data-faq-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const body = btn.nextElementSibling;
          const expanded = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          if (expanded) {
            body.setAttribute('hidden', '');
          } else {
            body.removeAttribute('hidden');
          }
        });
      });
    }
  };
}
