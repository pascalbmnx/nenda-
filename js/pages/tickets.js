import { t } from '../data/i18n.js';
import { StorageService } from '../services/storage.js';
import { BookingService } from '../services/booking.js';
import { JOURNEY_STAGES } from '../services/tracking.js';
import { renderDigitalTicket, bindTicketActions } from '../components/ticket.js';
import { icon } from '../components/icons.js';
import { escapeHtml, showToast } from '../components/notifications.js';

function getCountdownText(dateStr, timeStr) {
  const target = new Date(`${dateStr}T${timeStr}:00`);
  const diff = target.getTime() - Date.now();
  if (Number.isNaN(diff)) return 'Scheduled departure';
  if (diff <= 0) return 'Departure time reached (Demo Schedule)';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function renderTicketsPage(ctx) {
  const { lang, navigate } = ctx;

  const html = `
    <section class="section-tight">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Offline IndexedDB Vault &amp; Journey Progress</div>
            <h1 class="section-title">${escapeHtml(t('navMyTickets', lang))}</h1>
          </div>
          <a href="#/search" class="btn btn-primary btn-sm" data-nav="/search">Book Another Trip</a>
        </div>

        <div id="tickets-root">
          <div class="surface-card" style="padding:32px;text-align:center;">Loading saved boarding passes...</div>
        </div>
      </div>
    </section>
  `;

  return {
    html,
    async onMount(root) {
      const container = root.querySelector('#tickets-root');
      let tickets = await StorageService.getTickets();
      let filterStatus = 'all';
      let countdownTimer = null;

      const render = () => {
        if (countdownTimer) {
          clearInterval(countdownTimer);
          countdownTimer = null;
        }

        if (tickets.length === 0) {
          container.innerHTML = `
            <div class="surface-card" style="padding:48px 24px;text-align:center;">
              <div style="width:52px;height:52px;border-radius:14px;background:var(--accent-soft);color:var(--accent-primary);display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px;">
                ${icon('ticket', 26)}
              </div>
              <h2 style="font-size:1.3rem;">No Local Tickets Saved Yet</h2>
              <p style="margin-top:8px;max-width:46ch;margin-inline:auto;">
                Search any Tanzanian route, choose your seats, and complete the simulated checkout to generate an offline-ready QR boarding pass.
              </p>
              <a href="#/search" class="btn btn-primary" style="margin-top:20px;" data-nav="/search">Find Buses Now</a>
            </div>
          `;
          return;
        }

        const activeTicket =
          tickets.find((tk) => tk.reference === ctx.activeTicketRef) ||
          tickets.find((tk) => tk.ticketStatus === 'active') ||
          tickets[0];

        const stageIdx = activeTicket.journeyStageIndex || 0;
        const currentStage = JOURNEY_STAGES[stageIdx] || JOURNEY_STAGES[0];
        const checklist = StorageService.getChecklist();

        const filteredTickets =
          filterStatus === 'all' ? tickets : tickets.filter((tk) => tk.ticketStatus === filterStatus);

        container.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:28px;">
            <!-- Ticket Switcher & Countdown -->
            <div class="grid-2" style="align-items:stretch;">
              <div class="surface-card" style="padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                  <div class="segmented-bar">
                    ${['all', 'active', 'completed', 'cancelled']
                      .map(
                        (st) => `
                      <button type="button" class="segmented-tab ${filterStatus === st ? 'is-active' : ''}" data-filter-status="${st}">
                        ${st.charAt(0).toUpperCase() + st.slice(1)}
                      </button>
                    `
                      )
                      .join('')}
                  </div>
                  <span class="meta-line tabular-nums">${filteredTickets.length} pass(es)</span>
                </div>

                <div style="display:flex;flex-direction:column;gap:8px;max-height:210px;overflow-y:auto;">
                  ${filteredTickets
                    .map(
                      (tk) => `
                    <button
                      type="button"
                      class="popover-item ${tk.reference === activeTicket.reference ? 'is-unread' : ''}"
                      data-select-ticket="${escapeHtml(tk.reference)}"
                      style="border:1px solid ${tk.reference === activeTicket.reference ? 'var(--accent-primary)' : 'var(--border-hairline)'};flex-direction:row;justify-content:space-between;align-items:center;"
                    >
                      <span>
                        <strong style="display:block;font-size:0.9rem;">${escapeHtml(tk.fromCity)} → ${escapeHtml(tk.toCity)}</strong>
                        <span class="meta-line">
                          <span class="mono">${escapeHtml(tk.reference)}</span>
                          <span class="meta-sep">·</span>
                          <span>Seats: ${escapeHtml(tk.seats.join(', '))}</span>
                        </span>
                      </span>
                      <span style="font-size:0.78rem;font-weight:600;text-transform:capitalize;">${escapeHtml(tk.ticketStatus)}</span>
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <!-- Journey Countdown & Quick Actions -->
              <div class="surface-card" style="padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                <div>
                  <div class="meta-line">
                    ${icon('clock', 15)}
                    <span>Journey Countdown</span>
                    <span class="meta-sep">·</span>
                    <span class="mono">${escapeHtml(activeTicket.date)} ${escapeHtml(activeTicket.departureTime)}</span>
                  </div>
                  <div id="journey-countdown-value" class="mono" style="font-size:1.6rem;font-weight:700;color:var(--accent-primary);margin-top:8px;">
                    ${getCountdownText(activeTicket.date, activeTicket.departureTime)}
                  </div>
                </div>

                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <button type="button" id="open-route-map-btn" class="btn btn-primary btn-sm">
                    ${icon('map', 15)} Open Route Map Simulation
                  </button>
                  ${
                    activeTicket.ticketStatus === 'active'
                      ? `<button type="button" id="cancel-ticket-btn" class="btn btn-danger btn-sm">Cancel Ticket</button>`
                      : ''
                  }
                  <button type="button" id="delete-ticket-btn" class="btn btn-outline btn-sm">
                    ${icon('trash', 14)} Delete Record
                  </button>
                </div>
              </div>
            </div>

            <!-- Digital Boarding Pass -->
            ${renderDigitalTicket(activeTicket, lang)}

            <!-- 8-Stage Animated Journey Progress -->
            <section class="surface-card journey-progress-card">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
                <div>
                  <h2 style="font-size:1.25rem;">${escapeHtml(t('journeyProgressTitle', lang))}</h2>
                  <p style="font-size:0.84rem;margin-top:3px;">${escapeHtml(t('journeySimLabel', lang))}</p>
                </div>
                <div style="text-align:right;">
                  <div class="mono" style="font-size:1.35rem;font-weight:700;color:var(--accent-primary);">${currentStage.pct}%</div>
                  <div style="font-size:0.82rem;font-weight:600;">${escapeHtml(lang === 'sw' ? currentStage.labelSw : currentStage.label)}</div>
                </div>
              </div>

              <div class="journey-road-track">
                <div class="journey-progress-rail">
                  <div class="journey-progress-fill" style="width:${currentStage.pct}%;"></div>
                  <div class="journey-moving-bus" style="left:${currentStage.pct}%;">
                    <span style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:10px;background:var(--accent-primary);color:#ffffff;box-shadow:var(--shadow-md);">
                      ${icon('bus', 19)}
                    </span>
                  </div>
                </div>
              </div>

              <div class="stages-grid">
                ${JOURNEY_STAGES.map((st, idx) => {
                  const cls = idx < stageIdx ? 'is-done' : idx === stageIdx ? 'is-current' : '';
                  return `
                    <button type="button" class="stage-step ${cls}" data-stage-jump="${idx}">
                      <span class="stage-dot">${idx < stageIdx ? '✓' : idx + 1}</span>
                      <span class="stage-label">${escapeHtml(lang === 'sw' ? st.labelSw : st.label)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-top:20px;padding-top:16px;border-top:1px solid var(--border-hairline);">
                <div class="meta-line">
                  <span>Departure: <strong class="tabular-nums">${escapeHtml(activeTicket.departureTime)}</strong></span>
                  <span class="meta-sep">·</span>
                  <span>Est. Arrival: <strong class="tabular-nums">${escapeHtml(activeTicket.arrivalTime)}</strong></span>
                  <span class="meta-sep">·</span>
                  <span>Destination: <strong>${escapeHtml(activeTicket.toCity)}</strong></span>
                </div>
                <div style="display:flex;gap:8px;">
                  <button type="button" id="stage-prev-btn" class="btn btn-secondary btn-sm">Previous Stage</button>
                  <button type="button" id="stage-next-btn" class="btn btn-primary btn-sm">Advance Stage</button>
                  <button type="button" id="stage-reset-btn" class="btn btn-outline btn-sm">Reset</button>
                </div>
              </div>
            </section>

            <!-- Interactive Travel Checklist -->
            <section class="surface-card" style="padding:24px;">
              <h2 style="font-size:1.15rem;margin-bottom:6px;">Travel Preparation Checklist</h2>
              <p style="font-size:0.86rem;margin-bottom:16px;">Persisted locally in your browser before boarding.</p>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
                ${checklist
                  .map(
                    (item) => `
                  <label class="checkbox-row" style="padding:12px 14px;border-radius:10px;border:1px solid var(--border-hairline);background:var(--bg-surface-subtle);">
                    <span style="text-decoration:${item.done ? 'line-through' : 'none'};opacity:${item.done ? '0.68' : '1'};">
                      ${escapeHtml(lang === 'sw' && item.labelSw ? item.labelSw : item.label)}
                    </span>
                    <input type="checkbox" data-checklist-id="${item.id}" ${item.done ? 'checked' : ''} />
                  </label>
                `
                  )
                  .join('')}
              </div>
            </section>
          </div>
        `;

        bindTicketActions(container, tickets);

        countdownTimer = setInterval(() => {
          const el = container.querySelector('#journey-countdown-value');
          if (el) {
            el.textContent = getCountdownText(activeTicket.date, activeTicket.departureTime);
          } else {
            clearInterval(countdownTimer);
          }
        }, 1000);

        container.querySelectorAll('[data-filter-status]').forEach((btn) => {
          btn.addEventListener('click', () => {
            filterStatus = btn.dataset.filterStatus;
            render();
          });
        });

        container.querySelectorAll('[data-select-ticket]').forEach((btn) => {
          btn.addEventListener('click', () => {
            ctx.setActiveTicketRef(btn.dataset.selectTicket);
            render();
          });
        });

        container.querySelector('#open-route-map-btn')?.addEventListener('click', () => {
          ctx.setTrackingRoute(activeTicket.fromId, activeTicket.toId);
          navigate('/tracking');
        });

        container.querySelector('#cancel-ticket-btn')?.addEventListener('click', async () => {
          await BookingService.cancelTicket(activeTicket.id);
          tickets = await StorageService.getTickets();
          showToast('Local booking cancelled and seats released.', 'info');
          render();
        });

        container.querySelector('#delete-ticket-btn')?.addEventListener('click', async () => {
          await StorageService.deleteTicket(activeTicket.id);
          tickets = await StorageService.getTickets();
          ctx.setActiveTicketRef(tickets[0]?.reference || null);
          showToast('Local booking record deleted.', 'info');
          render();
        });

        const setStage = async (nextIdx) => {
          await BookingService.updateTicketStage(activeTicket.id, nextIdx);
          tickets = await StorageService.getTickets();
          render();
        };

        container.querySelectorAll('[data-stage-jump]').forEach((btn) => {
          btn.addEventListener('click', () => setStage(Number(btn.dataset.stageJump)));
        });
        container.querySelector('#stage-prev-btn')?.addEventListener('click', () => setStage(stageIdx - 1));
        container.querySelector('#stage-next-btn')?.addEventListener('click', () => setStage(stageIdx + 1));
        container.querySelector('#stage-reset-btn')?.addEventListener('click', () => setStage(0));

        container.querySelectorAll('[data-checklist-id]').forEach((cb) => {
          cb.addEventListener('change', () => {
            const updated = checklist.map((item) =>
              item.id === cb.dataset.checklistId ? { ...item, done: cb.checked } : item
            );
            StorageService.saveChecklist(updated);
            render();
          });
        });
      };

      render();

      return () => {
        if (countdownTimer) clearInterval(countdownTimer);
      };
    }
  };
}
