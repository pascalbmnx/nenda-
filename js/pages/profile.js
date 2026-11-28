import { DESTINATIONS, getDestinationById } from '../data/destinations.js';
import { t } from '../data/i18n.js';
import { StorageService } from '../services/storage.js';
import { BookingService } from '../services/booking.js';
import { icon } from '../components/icons.js';
import { escapeHtml, showToast } from '../components/notifications.js';

export function renderProfilePage(ctx) {
  const { lang, navigate } = ctx;

  const html = `
    <section class="section-tight">
      <div class="container">
        <div id="profile-dashboard-root"></div>
      </div>
    </section>
  `;

  return {
    html,
    async onMount(root) {
      const container = root.querySelector('#profile-dashboard-root');
      let tickets = await StorageService.getTickets();

      const render = () => {
        const profile = StorageService.getProfile();
        const prefs = StorageService.getPrefs();
        const savedDestIds = StorageService.getSavedDestinations();

        const activeTickets = tickets.filter((tk) => tk.ticketStatus === 'active');
        const completedTickets = tickets.filter((tk) => tk.ticketStatus === 'completed');
        const cancelledTickets = tickets.filter((tk) => tk.ticketStatus === 'cancelled');

        container.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:28px;">
            <!-- Welcome Header -->
            <div class="surface-card" style="padding:26px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;">
              <div>
                <div class="section-kicker">${escapeHtml(t('dashboardTitle', lang))} · Local Storage Profile</div>
                <h1 style="font-size:clamp(1.5rem,2.6vw,2.1rem);">Karibu, ${escapeHtml(profile.fullName)}</h1>
                <div class="meta-line" style="margin-top:6px;">
                  <span>${escapeHtml(profile.phone)}</span>
                  <span class="meta-sep">·</span>
                  <span>${escapeHtml(profile.email)}</span>
                  <span class="meta-sep">·</span>
                  <span>Home Hub: ${escapeHtml(getDestinationById(profile.homeCityId).city)}</span>
                </div>
              </div>
              <a href="#/search" class="btn btn-primary" data-nav="/search">Book New Journey</a>
            </div>

            <!-- Summary Metrics -->
            <div class="grid-4">
              <div class="surface-card" style="padding:20px;">
                <div style="font-size:0.8rem;color:var(--text-muted);">Active / Upcoming</div>
                <div class="mono" style="font-size:1.85rem;font-weight:800;color:var(--accent-primary);margin-top:6px;">${activeTickets.length}</div>
              </div>
              <div class="surface-card" style="padding:20px;">
                <div style="font-size:0.8rem;color:var(--text-muted);">Completed Trips</div>
                <div class="mono" style="font-size:1.85rem;font-weight:800;margin-top:6px;">${completedTickets.length}</div>
              </div>
              <div class="surface-card" style="padding:20px;">
                <div style="font-size:0.8rem;color:var(--text-muted);">Cancelled Tickets</div>
                <div class="mono" style="font-size:1.85rem;font-weight:800;margin-top:6px;">${cancelledTickets.length}</div>
              </div>
              <div class="surface-card" style="padding:20px;">
                <div style="font-size:0.8rem;color:var(--text-muted);">Saved Destinations</div>
                <div class="mono" style="font-size:1.85rem;font-weight:800;margin-top:6px;">${savedDestIds.length}</div>
              </div>
            </div>

            <!-- Bookings & Saved Destinations -->
            <div class="grid-2" style="align-items:start;">
              <div class="surface-card" style="padding:24px;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
                  <h2 style="font-size:1.15rem;">Recent Bookings &amp; Tickets</h2>
                  ${
                    tickets.length > 0
                      ? `<button type="button" id="clear-bookings-btn" class="btn btn-danger btn-sm">Clear All Records</button>`
                      : ''
                  }
                </div>

                ${
                  tickets.length === 0
                    ? `<p style="font-size:0.9rem;color:var(--text-muted);">No local bookings yet. Complete a simulated booking to manage tickets here.</p>`
                    : `<div style="display:flex;flex-direction:column;gap:10px;">
                        ${tickets
                          .map(
                            (tk) => `
                          <div style="padding:14px;border-radius:12px;border:1px solid var(--border-hairline);background:var(--bg-surface-subtle);display:flex;align-items:center;justify-content:space-between;gap:12px;">
                            <div>
                              <strong style="font-size:0.95rem;">${escapeHtml(tk.fromCity)} → ${escapeHtml(tk.toCity)}</strong>
                              <div class="meta-line" style="margin-top:3px;">
                                <span class="mono">${escapeHtml(tk.reference)}</span>
                                <span class="meta-sep">·</span>
                                <span class="tabular-nums">${escapeHtml(tk.date)}</span>
                                <span class="meta-sep">·</span>
                                <span style="text-transform:capitalize;">${escapeHtml(tk.ticketStatus)}</span>
                              </div>
                            </div>
                            <div style="display:flex;gap:6px;">
                              <button type="button" class="btn btn-secondary btn-sm" data-view-tk="${escapeHtml(tk.reference)}">View</button>
                              <button type="button" class="icon-btn" data-del-tk="${escapeHtml(tk.id)}" aria-label="Delete booking">${icon('trash', 15)}</button>
                            </div>
                          </div>
                        `
                          )
                          .join('')}
                      </div>`
                }
              </div>

              <div class="surface-card" style="padding:24px;">
                <h2 style="font-size:1.15rem;margin-bottom:14px;">Saved Destinations</h2>
                <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
                  ${
                    savedDestIds.length === 0
                      ? `<span style="font-size:0.88rem;color:var(--text-muted);">No saved destinations yet.</span>`
                      : savedDestIds
                          .map((id) => {
                            const d = getDestinationById(id);
                            return `
                              <div style="display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;border:1px solid var(--border-hairline);background:var(--bg-surface-subtle);font-size:0.86rem;font-weight:600;">
                                <button type="button" data-search-saved="${d.id}">${escapeHtml(d.city)}</button>
                                <button type="button" data-remove-saved="${d.id}" aria-label="Remove ${escapeHtml(d.city)}" style="color:var(--text-muted);">${icon('close', 13)}</button>
                              </div>
                            `;
                          })
                          .join('')
                  }
                </div>
                <div style="display:flex;gap:8px;">
                  <select id="add-saved-dest-select" class="select-control">
                    ${DESTINATIONS.map((d) => `<option value="${d.id}">${escapeHtml(d.city)} (${escapeHtml(d.region)})</option>`).join('')}
                  </select>
                  <button type="button" id="add-saved-dest-btn" class="btn btn-secondary">Save Hub</button>
                </div>
              </div>
            </div>

            <!-- Profile Editor & Preferences -->
            <div class="grid-2" style="align-items:start;">
              <form id="profile-edit-form" class="surface-card" style="padding:24px;display:flex;flex-direction:column;gap:14px;" novalidate>
                <h2 style="font-size:1.15rem;">Profile Management</h2>
                <div class="field-group">
                  <label class="field-label" for="prof-name">Full Name</label>
                  <input type="text" id="prof-name" class="input-control" value="${escapeHtml(profile.fullName)}" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="prof-phone">Tanzanian Phone Number</label>
                  <input type="tel" id="prof-phone" class="input-control tabular-nums" value="${escapeHtml(profile.phone)}" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="prof-email">Email Address</label>
                  <input type="email" id="prof-email" class="input-control" value="${escapeHtml(profile.email)}" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="prof-home">Preferred Departure City</label>
                  <select id="prof-home" class="select-control">
                    ${DESTINATIONS.map((d) => `<option value="${d.id}" ${d.id === profile.homeCityId ? 'selected' : ''}>${escapeHtml(d.city)}</option>`).join('')}
                  </select>
                </div>
                <button type="submit" class="btn btn-primary" style="align-self:flex-start;">Save Profile</button>
              </form>

              <div class="surface-card" style="padding:24px;display:flex;flex-direction:column;gap:16px;">
                <h2 style="font-size:1.15rem;">Theme, Language &amp; Notification Preferences</h2>

                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span>Color Theme</span>
                  <div class="segmented-bar">
                    <button type="button" class="segmented-tab ${prefs.theme === 'light' ? 'is-active' : ''}" data-pref-theme="light">Light</button>
                    <button type="button" class="segmented-tab ${prefs.theme === 'dark' ? 'is-active' : ''}" data-pref-theme="dark">Dark</button>
                  </div>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span>Interface Language</span>
                  <div class="segmented-bar">
                    <button type="button" class="segmented-tab ${prefs.lang === 'en' ? 'is-active' : ''}" data-pref-lang="en">English</button>
                    <button type="button" class="segmented-tab ${prefs.lang === 'sw' ? 'is-active' : ''}" data-pref-lang="sw">Kiswahili</button>
                  </div>
                </div>

                <label class="checkbox-row">
                  <span>Simulated SMS Departure Reminders</span>
                  <input type="checkbox" id="pref-sms" ${prefs.notifySms ? 'checked' : ''} />
                </label>

                <label class="checkbox-row">
                  <span>Simulated Email Ticket Copies</span>
                  <input type="checkbox" id="pref-email" ${prefs.notifyEmail ? 'checked' : ''} />
                </label>

                <label class="checkbox-row">
                  <span>Boarding Stage Alerts</span>
                  <input type="checkbox" id="pref-boarding" ${prefs.notifyBoardingAlerts ? 'checked' : ''} />
                </label>
              </div>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-view-tk]').forEach((btn) => {
          btn.addEventListener('click', () => {
            ctx.setActiveTicketRef(btn.dataset.viewTk);
            navigate('/tickets');
          });
        });

        container.querySelectorAll('[data-del-tk]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            await StorageService.deleteTicket(btn.dataset.delTk);
            tickets = await StorageService.getTickets();
            showToast('Booking deleted from local storage.', 'info');
            render();
          });
        });

        container.querySelector('#clear-bookings-btn')?.addEventListener('click', async () => {
          await StorageService.clearAllUserBookings();
          tickets = [];
          ctx.setActiveTicketRef(null);
          showToast('All local booking records cleared.', 'info');
          render();
        });

        container.querySelectorAll('[data-remove-saved]').forEach((btn) => {
          btn.addEventListener('click', () => {
            StorageService.toggleSavedDestination(btn.dataset.removeSaved);
            render();
          });
        });

        container.querySelectorAll('[data-search-saved]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const toId = btn.dataset.searchSaved;
            const fromId = toId === 'dar' ? 'dodoma' : 'dar';
            ctx.updateSearchDraft({ fromId, toId });
            navigate('/search');
          });
        });

        container.querySelector('#add-saved-dest-btn')?.addEventListener('click', () => {
          const val = container.querySelector('#add-saved-dest-select').value;
          const current = StorageService.getSavedDestinations();
          if (!current.includes(val)) {
            StorageService.toggleSavedDestination(val);
            render();
          }
        });

        container.querySelector('#profile-edit-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const fullName = container.querySelector('#prof-name').value.trim();
          const phone = container.querySelector('#prof-phone').value.trim();
          const email = container.querySelector('#prof-email').value.trim();
          const homeCityId = container.querySelector('#prof-home').value;

          if (fullName.length < 2) {
            showToast('Please enter a valid full name.', 'error');
            return;
          }
          if (!BookingService.validateTanzanianPhone(phone)) {
            showToast('Enter a valid Tanzanian phone number (+255 or 06/07).', 'error');
            return;
          }
          if (!BookingService.validateEmail(email)) {
            showToast('Please enter a valid email address.', 'error');
            return;
          }

          StorageService.saveProfile({ fullName, phone, email, homeCityId });
          ctx.refreshChrome();
          showToast('Profile saved to LocalStorage.', 'success');
          render();
        });

        container.querySelectorAll('[data-pref-theme]').forEach((btn) => {
          btn.addEventListener('click', () => {
            ctx.setTheme(btn.dataset.prefTheme);
            render();
          });
        });

        container.querySelectorAll('[data-pref-lang]').forEach((btn) => {
          btn.addEventListener('click', () => {
            ctx.setLang(btn.dataset.prefLang);
          });
        });

        ['#pref-sms', '#pref-email', '#pref-boarding'].forEach((sel) => {
          container.querySelector(sel)?.addEventListener('change', () => {
            StorageService.savePrefs({
              notifySms: container.querySelector('#pref-sms').checked,
              notifyEmail: container.querySelector('#pref-email').checked,
              notifyBoardingAlerts: container.querySelector('#pref-boarding').checked
            });
            showToast('Notification preferences updated.', 'success');
          });
        });
      };

      render();
    }
  };
}
