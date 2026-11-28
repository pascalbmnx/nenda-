import { getDestinationById } from '../data/destinations.js';
import { OPERATORS } from '../data/operators.js';
import { AMENITIES, BUS_CATEGORIES } from '../data/buses.js';
import { formatDuration } from '../data/routes.js';
import { t } from '../data/i18n.js';
import { SearchService } from '../services/search.js';
import { BookingService } from '../services/booking.js';
import { StorageService } from '../services/storage.js';
import { openDestinationPicker } from '../components/destination-picker.js';
import { icon } from '../components/icons.js';
import { escapeHtml, openModal, showToast } from '../components/notifications.js';

export function renderSearchPage(ctx) {
  const { lang, searchDraft, navigate } = ctx;
  const fromDest = getDestinationById(searchDraft.fromId);
  const toDest = getDestinationById(searchDraft.toId);
  const todayStr = new Date().toISOString().split('T')[0];

  const html = `
    <section class="section-tight" style="background:var(--bg-surface);border-bottom:1px solid var(--border-hairline);">
      <div class="container">
        <div class="meta-line" style="margin-bottom:8px;">
          <span>${escapeHtml(fromDest.city)} (${fromDest.code}) → ${escapeHtml(toDest.city)} (${toDest.code})</span>
          <span class="meta-sep">·</span>
          <span class="tabular-nums">${escapeHtml(searchDraft.date)}</span>
          <span class="meta-sep">·</span>
          <span class="tabular-nums">${searchDraft.passengers} ${Number(searchDraft.passengers) === 1 ? 'passenger' : 'passengers'}</span>
        </div>
        <h1 style="font-size:clamp(1.5rem,2.6vw,2rem);">Available Coaches Across Tanzania</h1>

        <form id="inline-search-form" style="margin-top:18px;display:grid;grid-template-columns:1fr auto 1fr 0.75fr 0.6fr auto;gap:10px;align-items:end;">
          <div class="field-group">
            <span class="field-label">${escapeHtml(t('fromLabel', lang))}</span>
            <button type="button" id="sr-pick-from" class="picker-trigger">
              <span class="picker-city" id="sr-from-city">${escapeHtml(fromDest.city)}</span>
              ${icon('chevronDown', 15)}
            </button>
          </div>
          <button type="button" id="sr-swap-btn" class="swap-btn" aria-label="Swap cities">${icon('swap', 16)}</button>
          <div class="field-group">
            <span class="field-label">${escapeHtml(t('toLabel', lang))}</span>
            <button type="button" id="sr-pick-to" class="picker-trigger">
              <span class="picker-city" id="sr-to-city">${escapeHtml(toDest.city)}</span>
              ${icon('chevronDown', 15)}
            </button>
          </div>
          <div class="field-group">
            <label class="field-label" for="sr-date">${escapeHtml(t('departureDate', lang))}</label>
            <input type="date" id="sr-date" class="input-control tabular-nums" min="${todayStr}" value="${escapeHtml(searchDraft.date)}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="sr-passengers">${escapeHtml(t('passengersLabel', lang))}</label>
            <select id="sr-passengers" class="select-control tabular-nums">
              ${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${Number(searchDraft.passengers) === n ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="btn btn-primary">${icon('search', 16)} Update</button>
        </form>
      </div>
    </section>

    <section class="section-tight">
      <div class="container">
        <div class="search-layout">
          <!-- Filters Sidebar -->
          <aside class="surface-card filter-panel" aria-label="Search Filters">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <h2 style="font-size:1.05rem;">${escapeHtml(t('filtersTitle', lang))}</h2>
              <button type="button" id="reset-filters-btn" style="font-size:0.8rem;font-weight:600;color:var(--accent-primary);">
                ${escapeHtml(t('resetFilters', lang))}
              </button>
            </div>

            <div class="filter-section">
              <div class="filter-heading">${escapeHtml(t('priceRangeLabel', lang))}</div>
              <input type="range" id="filter-max-price" min="15000" max="120000" step="2500" value="120000" style="width:100%;accent-color:var(--accent-primary);" />
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--text-muted);margin-top:4px;">
                <span>TZS 15,000</span>
                <strong id="filter-price-readout" class="mono" style="color:var(--text-primary);">TZS 120,000</strong>
              </div>
            </div>

            <div class="filter-section">
              <div class="filter-heading">${escapeHtml(t('departureTimeLabel', lang))}</div>
              <div class="checkbox-list">
                ${[
                  ['morning', 'Morning (05:00 – 09:59)'],
                  ['midday', 'Midday (10:00 – 12:59)'],
                  ['afternoon', 'Afternoon (13:00 – 17:59)'],
                  ['night', 'Evening / Night (18:00+)']
                ]
                  .map(
                    ([val, label]) => `
                  <label class="checkbox-row">
                    <span>${label}</span>
                    <input type="checkbox" name="period-filter" value="${val}" />
                  </label>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div class="filter-section">
              <div class="filter-heading">${escapeHtml(t('categoryFilterLabel', lang))}</div>
              <div class="checkbox-list">
                ${BUS_CATEGORIES.map(
                  (cat) => `
                  <label class="checkbox-row">
                    <span>${escapeHtml(cat.name)}</span>
                    <input type="checkbox" name="cat-filter" value="${cat.id}" />
                  </label>
                `
                ).join('')}
              </div>
            </div>

            <div class="filter-section">
              <div class="filter-heading">${escapeHtml(t('operatorsFilterLabel', lang))}</div>
              <div class="checkbox-list">
                ${OPERATORS.map(
                  (op) => `
                  <label class="checkbox-row">
                    <span>${escapeHtml(op.name)}</span>
                    <input type="checkbox" name="op-filter" value="${op.id}" />
                  </label>
                `
                ).join('')}
              </div>
            </div>

            <div class="filter-section">
              <label class="filter-heading" for="filter-min-seats" style="display:block;">${escapeHtml(t('minSeatsLabel', lang))}</label>
              <select id="filter-min-seats" class="select-control tabular-nums">
                <option value="1">1+ seat available</option>
                <option value="2">2+ seats available</option>
                <option value="4">4+ seats available</option>
                <option value="6">6+ seats available</option>
              </select>
            </div>
          </aside>

          <!-- Results List -->
          <div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
              <div id="results-count-label" style="font-weight:600;color:var(--text-secondary);">Searching coaches...</div>
              <div style="display:flex;align-items:center;gap:10px;">
                <label for="sort-select" style="font-size:0.84rem;color:var(--text-muted);">${escapeHtml(t('sortLabel', lang))}</label>
                <select id="sort-select" class="select-control" style="width:auto;min-height:38px;padding-block:6px;">
                  <option value="departure-asc">Earliest Departure</option>
                  <option value="price-asc">Lowest Fare (TZS)</option>
                  <option value="price-desc">Highest Fare (TZS)</option>
                  <option value="duration-asc">Shortest Duration</option>
                  <option value="rating-desc">Highest Operator Rating</option>
                </select>
              </div>
            </div>

            <div id="search-results-list" style="display:flex;flex-direction:column;gap:16px;"></div>
          </div>
        </div>
      </div>
    </section>
  `;

  return {
    html,
    onMount(root) {
      const resultsEl = root.querySelector('#search-results-list');
      const countEl = root.querySelector('#results-count-label');

      let allSchedules = SearchService.searchBuses(searchDraft);

      const filters = {
        maxPrice: 120000,
        periods: [],
        operators: [],
        categories: [],
        minSeats: Number(searchDraft.passengers) || 1,
        sortBy: 'departure-asc'
      };

      const minSeatsSelect = root.querySelector('#filter-min-seats');
      if (minSeatsSelect) minSeatsSelect.value = String(Math.min(6, filters.minSeats));

      const renderSkeletons = () => {
        resultsEl.innerHTML = [1, 2, 3]
          .map(
            () => `
          <div class="surface-card bus-card">
            <div class="skeleton-box" style="width:100%;aspect-ratio:4/3;"></div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div class="skeleton-box" style="height:20px;width:45%;"></div>
              <div class="skeleton-box" style="height:28px;width:85%;"></div>
              <div class="skeleton-box" style="height:16px;width:65%;"></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-end;">
              <div class="skeleton-box" style="height:26px;width:120px;"></div>
              <div class="skeleton-box" style="height:38px;width:130px;"></div>
            </div>
          </div>
        `
          )
          .join('');
      };

      const renderList = () => {
        const filtered = SearchService.applyFilters(allSchedules, filters);
        countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'coach' : 'coaches'} found · ${getDestinationById(searchDraft.fromId).city} to ${getDestinationById(searchDraft.toId).city}`;

        if (filtered.length === 0) {
          resultsEl.innerHTML = `
            <div class="surface-card" style="padding:42px 24px;text-align:center;">
              <h3 style="font-size:1.2rem;">${escapeHtml(t('emptySearchTitle', lang))}</h3>
              <p style="margin-top:8px;max-width:44ch;margin-inline:auto;">${escapeHtml(t('emptySearchDesc', lang))}</p>
              <button type="button" id="empty-reset-btn" class="btn btn-primary" style="margin-top:18px;">
                ${escapeHtml(t('resetFilters', lang))}
              </button>
            </div>
          `;
          resultsEl.querySelector('#empty-reset-btn')?.addEventListener('click', resetAllFilters);
          return;
        }

        resultsEl.innerHTML = filtered
          .map((bus) => {
            const amenityLabels = bus.amenities
              .slice(0, 4)
              .map((a) => AMENITIES[a]?.label || a)
              .join(' · ');

            return `
              <article class="surface-card-interactive bus-card">
                <div class="bus-thumb">
                  <img src="${bus.image}" alt="${escapeHtml(bus.operatorName)} ${escapeHtml(bus.categoryName)}" loading="lazy" referrerpolicy="no-referrer" />
                </div>

                <div>
                  <div class="meta-line">
                    <strong style="color:var(--text-primary);font-size:0.95rem;">${escapeHtml(bus.operatorName)}</strong>
                    <span class="meta-sep">·</span>
                    <span>${escapeHtml(bus.categoryName)}</span>
                    <span class="meta-sep">·</span>
                    <span class="tabular-nums">★ ${bus.operatorRating.toFixed(1)}</span>
                  </div>

                  <div class="bus-timeline-row">
                    <div>
                      <div class="bus-time">${bus.departureTime}</div>
                      <div class="bus-terminal-name">${escapeHtml(bus.fromTerminal)}</div>
                    </div>
                    <div class="route-connector">
                      <span class="mono" style="font-size:0.75rem;color:var(--text-muted);">${formatDuration(bus.durationMin)}</span>
                      <div class="route-connector-line"></div>
                      <span class="mono" style="font-size:0.72rem;color:var(--text-muted);">${bus.distanceKm} km</span>
                    </div>
                    <div style="text-align:right;">
                      <div class="bus-time">${bus.arrivalTime} <span style="font-size:0.75rem;color:var(--accent-primary);">${bus.arrivalDayBadge}</span></div>
                      <div class="bus-terminal-name">${escapeHtml(bus.toTerminal)}</div>
                    </div>
                  </div>

                  <div class="meta-line">
                    <span>${escapeHtml(amenityLabels)}</span>
                    <span class="meta-sep">·</span>
                    <span class="tabular-nums" style="color:${bus.availableSeats <= 5 ? 'var(--status-warning)' : 'var(--status-success)'};font-weight:600;">
                      ${bus.availableSeats} ${escapeHtml(t('availableSeats', lang))}
                    </span>
                  </div>
                </div>

                <div class="bus-price-col">
                  <div style="font-size:0.75rem;color:var(--text-muted);">Per passenger</div>
                  <div class="bus-price-value">${BookingService.formatTzs(bus.priceTzs)}</div>
                  <button type="button" class="btn btn-primary btn-sm" style="width:100%;" data-select-bus="${bus.id}">
                    ${escapeHtml(t('selectSeats', lang))}
                  </button>
                  <button type="button" class="btn btn-outline btn-sm" style="width:100%;" data-details-bus="${bus.id}">
                    ${escapeHtml(t('viewDetails', lang))}
                  </button>
                </div>
              </article>
            `;
          })
          .join('');

        resultsEl.querySelectorAll('[data-select-bus]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const bus = allSchedules.find((s) => s.id === btn.dataset.selectBus);
            if (bus) {
              ctx.setSelectedSchedule(bus);
              navigate('/booking');
            }
          });
        });

        resultsEl.querySelectorAll('[data-details-bus]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const bus = allSchedules.find((s) => s.id === btn.dataset.detailsBus);
            if (!bus) return;
            openModal({
              title: `${bus.operatorName} — ${bus.categoryName}`,
              bodyHtml: `
                <div style="display:flex;flex-direction:column;gap:14px;">
                  <img src="${bus.image}" alt="${escapeHtml(bus.categoryName)}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;" referrerpolicy="no-referrer" />
                  <div class="meta-line">
                    <span>${escapeHtml(bus.fromCity)} → ${escapeHtml(bus.toCity)}</span>
                    <span class="meta-sep">·</span>
                    <span class="tabular-nums">${bus.departureTime} – ${bus.arrivalTime}</span>
                    <span class="meta-sep">·</span>
                    <span>${formatDuration(bus.durationMin)}</span>
                  </div>
                  <p style="font-size:0.9rem;">
                    Boarding at <strong>${escapeHtml(bus.fromTerminal)}</strong> and arriving at <strong>${escapeHtml(bus.toTerminal)}</strong>.
                  </p>
                  <div>
                    <strong style="font-size:0.86rem;">Included Amenities</strong>
                    <div class="meta-line" style="margin-top:6px;">
                      ${bus.amenities.map((a) => `<span>${escapeHtml(AMENITIES[a]?.label || a)}</span>`).join('<span class="meta-sep">·</span>')}
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;padding-top:12px;border-top:1px solid var(--border-hairline);">
                    <strong class="mono" style="font-size:1.15rem;color:var(--accent-primary);">${BookingService.formatTzs(bus.priceTzs)}</strong>
                    <button type="button" id="modal-book-bus" class="btn btn-primary">${escapeHtml(t('selectSeats', lang))}</button>
                  </div>
                </div>
              `,
              onMount(modalRoot, close) {
                modalRoot.querySelector('#modal-book-bus')?.addEventListener('click', () => {
                  close();
                  ctx.setSelectedSchedule(bus);
                  navigate('/booking');
                });
              }
            });
          });
        });
      };

      const resetAllFilters = () => {
        filters.maxPrice = 120000;
        filters.periods = [];
        filters.operators = [];
        filters.categories = [];
        filters.minSeats = 1;
        filters.sortBy = 'departure-asc';
        root.querySelector('#filter-max-price').value = 120000;
        root.querySelector('#filter-price-readout').textContent = 'TZS 120,000';
        root.querySelector('#filter-min-seats').value = '1';
        root.querySelector('#sort-select').value = 'departure-asc';
        root.querySelectorAll('input[type="checkbox"]').forEach((c) => { c.checked = false; });
        renderList();
      };

      // Initial tactile skeleton load
      renderSkeletons();
      setTimeout(renderList, 280);

      // Filter listeners
      root.querySelector('#filter-max-price')?.addEventListener('input', (e) => {
        filters.maxPrice = Number(e.target.value);
        root.querySelector('#filter-price-readout').textContent = BookingService.formatTzs(filters.maxPrice);
        renderList();
      });

      root.querySelectorAll('input[name="period-filter"]').forEach((cb) => {
        cb.addEventListener('change', () => {
          filters.periods = Array.from(root.querySelectorAll('input[name="period-filter"]:checked')).map((c) => c.value);
          renderList();
        });
      });

      root.querySelectorAll('input[name="cat-filter"]').forEach((cb) => {
        cb.addEventListener('change', () => {
          filters.categories = Array.from(root.querySelectorAll('input[name="cat-filter"]:checked')).map((c) => c.value);
          renderList();
        });
      });

      root.querySelectorAll('input[name="op-filter"]').forEach((cb) => {
        cb.addEventListener('change', () => {
          filters.operators = Array.from(root.querySelectorAll('input[name="op-filter"]:checked')).map((c) => c.value);
          renderList();
        });
      });

      root.querySelector('#filter-min-seats')?.addEventListener('change', (e) => {
        filters.minSeats = Number(e.target.value);
        renderList();
      });

      root.querySelector('#sort-select')?.addEventListener('change', (e) => {
        filters.sortBy = e.target.value;
        renderList();
      });

      root.querySelector('#reset-filters-btn')?.addEventListener('click', resetAllFilters);

      // Inline Search Bar updates
      let srFrom = searchDraft.fromId;
      let srTo = searchDraft.toId;

      root.querySelector('#sr-pick-from')?.addEventListener('click', () => {
        openDestinationPicker({
          title: 'Select Departure City',
          selectedId: srFrom,
          excludeId: srTo,
          onSelect(id) {
            srFrom = id;
            root.querySelector('#sr-from-city').textContent = getDestinationById(id).city;
          }
        });
      });

      root.querySelector('#sr-pick-to')?.addEventListener('click', () => {
        openDestinationPicker({
          title: 'Select Arrival City',
          selectedId: srTo,
          excludeId: srFrom,
          onSelect(id) {
            srTo = id;
            root.querySelector('#sr-to-city').textContent = getDestinationById(id).city;
          }
        });
      });

      root.querySelector('#sr-swap-btn')?.addEventListener('click', () => {
        const tmp = srFrom;
        srFrom = srTo;
        srTo = tmp;
        root.querySelector('#sr-from-city').textContent = getDestinationById(srFrom).city;
        root.querySelector('#sr-to-city').textContent = getDestinationById(srTo).city;
      });

      root.querySelector('#inline-search-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const date = root.querySelector('#sr-date').value || todayStr;
        const passengers = Number(root.querySelector('#sr-passengers').value || 1);
        if (srFrom === srTo) {
          showToast('Departure and arrival cities must differ.', 'error');
          return;
        }
        ctx.updateSearchDraft({ fromId: srFrom, toId: srTo, date, passengers });
        StorageService.addRecentSearch({ fromId: srFrom, toId: srTo, date, passengers });
        allSchedules = SearchService.searchBuses({ fromId: srFrom, toId: srTo, date, passengers });
        renderSkeletons();
        setTimeout(renderList, 240);
      });
    }
  };
}
