import { t } from '../data/i18n.js';
import { StorageService } from '../services/storage.js';
import { BookingService, PAYMENT_METHODS } from '../services/booking.js';
import { SearchService } from '../services/search.js';
import { renderSeatSelector } from '../components/seat-selector.js';
import { icon } from '../components/icons.js';
import { escapeHtml, openModal, showToast } from '../components/notifications.js';

export function renderBookingPage(ctx) {
  const { lang, searchDraft, navigate } = ctx;
  let schedule = ctx.selectedSchedule;

  if (!schedule) {
    const fallbackList = SearchService.searchBuses(searchDraft);
    schedule = fallbackList[0];
    ctx.setSelectedSchedule(schedule);
  }

  const profile = StorageService.getProfile();
  const occupiedMap = StorageService.getOccupiedSeatsMap();
  const occupiedSeats = occupiedMap[schedule.id] || [];

  let step = 'seats'; // 'seats' | 'checkout'
  let selectedSeats = []; // [{ id, priceTzs }]
  let selectedPayment = 'mpesa';

  const html = `
    <section class="section-tight">
      <div class="container">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:24px;">
          <div>
            <div class="meta-line">
              <span>${escapeHtml(schedule.operatorName)}</span>
              <span class="meta-sep">·</span>
              <span>${escapeHtml(schedule.categoryName)}</span>
              <span class="meta-sep">·</span>
              <span class="tabular-nums">${escapeHtml(schedule.date)} · ${schedule.departureTime}</span>
            </div>
            <h1 style="font-size:clamp(1.45rem,2.6vw,2rem);margin-top:4px;">
              ${escapeHtml(schedule.fromCity)} → ${escapeHtml(schedule.toCity)}
            </h1>
          </div>
          <a href="#/search" class="btn btn-outline btn-sm" data-nav="/search">Change Coach</a>
        </div>

        <div class="segmented-bar" style="margin-bottom:24px;">
          <button type="button" id="step-tab-seats" class="segmented-tab is-active">1. Seat Selection</button>
          <button type="button" id="step-tab-checkout" class="segmented-tab">2. Passenger &amp; Payment Sim</button>
        </div>

        <div class="booking-layout">
          <div id="booking-main-panel" class="surface-card" style="padding:24px;"></div>

          <aside class="surface-card" style="padding:24px;position:sticky;top:calc(var(--header-height) + 20px);">
            <h2 style="font-size:1.15rem;">Booking Summary</h2>
            <div class="meta-line" style="margin-top:6px;">
              <span>${escapeHtml(schedule.fromTerminal)}</span>
              <span class="meta-sep">→</span>
              <span>${escapeHtml(schedule.toTerminal)}</span>
            </div>

            <div id="summary-seats-box" style="margin-top:18px;padding-block:14px;border-top:1px solid var(--border-hairline);border-bottom:1px solid var(--border-hairline);">
              <div style="display:flex;justify-content:space-between;font-size:0.9rem;">
                <span style="color:var(--text-secondary);">Selected Seats</span>
                <strong id="summary-seat-list" class="mono">None</strong>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:0.9rem;margin-top:8px;">
                <span style="color:var(--text-secondary);">Ticket Fare</span>
                <span id="summary-subtotal" class="mono">TZS 0</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:0.9rem;margin-top:8px;">
                <span style="color:var(--text-secondary);">Platform Service Fee</span>
                <span id="summary-fee" class="mono">TZS 0</span>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:16px;">
              <span style="font-weight:700;">Total Amount</span>
              <strong id="summary-total" class="mono" style="font-size:1.35rem;color:var(--accent-primary);">TZS 0</strong>
            </div>

            <p style="font-size:0.78rem;color:var(--text-muted);margin-top:12px;">
              ${escapeHtml(t('seatSelectionNote', lang))}
            </p>

            <button type="button" id="summary-continue-btn" class="btn btn-primary" style="width:100%;margin-top:16px;">
              ${escapeHtml(t('continueCheckout', lang))}
            </button>
          </aside>
        </div>
      </div>
    </section>
  `;

  return {
    html,
    onMount(root) {
      const mainPanel = root.querySelector('#booking-main-panel');
      const tabSeats = root.querySelector('#step-tab-seats');
      const tabCheckout = root.querySelector('#step-tab-checkout');
      const continueBtn = root.querySelector('#summary-continue-btn');

      const updateSummary = () => {
        const fare = BookingService.calculateFare(selectedSeats);
        root.querySelector('#summary-seat-list').textContent =
          selectedSeats.length > 0 ? selectedSeats.map((s) => s.id).join(', ') : 'None';
        root.querySelector('#summary-subtotal').textContent = BookingService.formatTzs(fare.ticketSubtotal);
        root.querySelector('#summary-fee').textContent = BookingService.formatTzs(fare.serviceFee);
        root.querySelector('#summary-total').textContent = BookingService.formatTzs(fare.totalAmount);
      };

      const renderStep = () => {
        tabSeats.classList.toggle('is-active', step === 'seats');
        tabCheckout.classList.toggle('is-active', step === 'checkout');
        continueBtn.style.display = step === 'seats' ? 'inline-flex' : 'none';

        if (step === 'seats') {
          mainPanel.innerHTML = `
            <div style="margin-bottom:16px;">
              <h2 style="font-size:1.2rem;">${escapeHtml(t('seatSelectionTitle', lang))}</h2>
              <p style="font-size:0.875rem;margin-top:4px;">
                Tap available seats to select for 1 or more passengers. Target passengers: <strong>${searchDraft.passengers}</strong>.
              </p>
            </div>
            ${renderSeatSelector({
              schedule,
              occupiedSeats,
              selectedSeatIds: selectedSeats.map((s) => s.id),
              lang
            })}
          `;

          mainPanel.querySelectorAll('[data-seat-id]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = btn.dataset.seatId;
              const priceTzs = Number(btn.dataset.seatPrice);
              const exists = selectedSeats.some((s) => s.id === id);

              if (exists) {
                selectedSeats = selectedSeats.filter((s) => s.id !== id);
              } else {
                if (selectedSeats.length >= 6) {
                  showToast('Maximum 6 seats per simulated booking.', 'error');
                  return;
                }
                selectedSeats.push({ id, priceTzs });
              }
              updateSummary();
              renderStep();
            });
          });
        } else {
          const fare = BookingService.calculateFare(selectedSeats);
          mainPanel.innerHTML = `
            <div>
              <h2 style="font-size:1.2rem;">${escapeHtml(t('checkoutTitle', lang))}</h2>
              <div style="margin-top:12px;padding:12px 14px;border-radius:10px;background:var(--status-warning-bg);color:var(--status-warning);font-size:0.84rem;font-weight:600;">
                ${escapeHtml(t('paymentSimNotice', lang))}
              </div>

              <form id="checkout-form" novalidate style="display:flex;flex-direction:column;gap:16px;margin-top:20px;">
                <div class="grid-2">
                  <div class="field-group">
                    <label class="field-label" for="pass-name">Full Name *</label>
                    <input type="text" id="pass-name" class="input-control" value="${escapeHtml(profile.fullName)}" required />
                    <span class="field-error-text" id="err-name" hidden></span>
                  </div>

                  <div class="field-group">
                    <label class="field-label" for="pass-phone">Tanzanian Phone Number *</label>
                    <input type="tel" id="pass-phone" class="input-control tabular-nums" value="${escapeHtml(profile.phone)}" placeholder="+255712345678 or 0712345678" required />
                    <span class="field-error-text" id="err-phone" hidden></span>
                  </div>
                </div>

                <div class="grid-2">
                  <div class="field-group">
                    <label class="field-label" for="pass-email">Email Address *</label>
                    <input type="email" id="pass-email" class="input-control" value="${escapeHtml(profile.email)}" required />
                    <span class="field-error-text" id="err-email" hidden></span>
                  </div>

                  <div class="field-group">
                    <label class="field-label" for="pass-gender">Gender (Optional)</label>
                    <select id="pass-gender" class="select-control">
                      <option value="unspecified" ${profile.gender === 'unspecified' ? 'selected' : ''}>Prefer not to say</option>
                      <option value="female" ${profile.gender === 'female' ? 'selected' : ''}>Female</option>
                      <option value="male" ${profile.gender === 'male' ? 'selected' : ''}>Male</option>
                    </select>
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label" for="pass-notes">Passenger / Boarding Notes (Optional)</label>
                  <input type="text" id="pass-notes" class="input-control" placeholder="e.g., Extra luggage or window preference" />
                </div>

                <div>
                  <div class="field-label" style="margin-bottom:8px;">Select Payment Simulation Method</div>
                  <div class="payment-methods-grid">
                    ${PAYMENT_METHODS.map(
                      (pm) => `
                      <button
                        type="button"
                        class="payment-option ${selectedPayment === pm.id ? 'is-active' : ''}"
                        data-pay-method="${pm.id}"
                      >
                        <span class="payment-swatch" style="background:${pm.color};"></span>
                        <span>
                          <strong style="display:block;font-size:0.88rem;">${escapeHtml(pm.name)}</strong>
                          <span style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(pm.prefixHint)}</span>
                        </span>
                      </button>
                    `
                    ).join('')}
                  </div>
                </div>

                <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid var(--border-hairline);">
                  <button type="button" id="back-to-seats-btn" class="btn btn-secondary">Back to Seats</button>
                  <button type="submit" class="btn btn-primary btn-lg">
                    ${icon('check', 17)} ${escapeHtml(t('confirmSimulatedBooking', lang))} (${BookingService.formatTzs(fare.totalAmount)})
                  </button>
                </div>
              </form>
            </div>
          `;

          mainPanel.querySelector('#back-to-seats-btn')?.addEventListener('click', () => {
            step = 'seats';
            renderStep();
          });

          mainPanel.querySelectorAll('[data-pay-method]').forEach((btn) => {
            btn.addEventListener('click', () => {
              selectedPayment = btn.dataset.payMethod;
              mainPanel.querySelectorAll('[data-pay-method]').forEach((b) =>
                b.classList.toggle('is-active', b.dataset.payMethod === selectedPayment)
              );
            });
          });

          mainPanel.querySelector('#checkout-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fullName = mainPanel.querySelector('#pass-name').value.trim();
            const phone = mainPanel.querySelector('#pass-phone').value.trim();
            const email = mainPanel.querySelector('#pass-email').value.trim();
            const gender = mainPanel.querySelector('#pass-gender').value;
            const notes = mainPanel.querySelector('#pass-notes').value.trim();

            const errName = mainPanel.querySelector('#err-name');
            const errPhone = mainPanel.querySelector('#err-phone');
            const errEmail = mainPanel.querySelector('#err-email');

            let valid = true;
            if (fullName.length < 3) {
              errName.textContent = 'Please enter passenger full name (at least 3 characters).';
              errName.removeAttribute('hidden');
              valid = false;
            } else {
              errName.setAttribute('hidden', '');
            }

            if (!BookingService.validateTanzanianPhone(phone)) {
              errPhone.textContent = 'Enter a valid Tanzanian mobile number (e.g. +255712345678 or 0712345678).';
              errPhone.removeAttribute('hidden');
              valid = false;
            } else {
              errPhone.setAttribute('hidden', '');
            }

            if (!BookingService.validateEmail(email)) {
              errEmail.textContent = 'Please enter a valid email address.';
              errEmail.removeAttribute('hidden');
              valid = false;
            } else {
              errEmail.setAttribute('hidden', '');
            }

            if (!valid) return;

            const payObj = PAYMENT_METHODS.find((p) => p.id === selectedPayment);
            openModal({
              title: 'Confirm Simulated Booking',
              bodyHtml: `
                <div style="display:flex;flex-direction:column;gap:12px;">
                  <p style="font-size:0.9rem;">
                    You are about to generate a local demonstration ticket for <strong>${escapeHtml(schedule.fromCity)} → ${escapeHtml(schedule.toCity)}</strong>.
                  </p>
                  <div style="padding:12px;border-radius:10px;background:var(--bg-surface-subtle);font-size:0.86rem;display:flex;flex-direction:column;gap:4px;">
                    <div><strong>Passenger:</strong> ${escapeHtml(fullName)} (${escapeHtml(phone)})</div>
                    <div><strong>Seats:</strong> <span class="mono">${selectedSeats.map((s) => s.id).join(', ')}</span></div>
                    <div><strong>Payment Simulation:</strong> ${escapeHtml(payObj?.name)}</div>
                    <div><strong>Simulated Total:</strong> <span class="mono">${BookingService.formatTzs(fare.totalAmount)}</span></div>
                  </div>
                  <p style="font-size:0.8rem;color:var(--status-warning);font-weight:600;">
                    No real money is charged and no external bus operator receives a reservation.
                  </p>
                  <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px;">
                    <button type="button" id="cancel-confirm-btn" class="btn btn-secondary">Cancel</button>
                    <button type="button" id="proceed-confirm-btn" class="btn btn-primary">Generate Digital Ticket</button>
                  </div>
                </div>
              `,
              onMount(modalRoot, close) {
                modalRoot.querySelector('#cancel-confirm-btn')?.addEventListener('click', close);
                modalRoot.querySelector('#proceed-confirm-btn')?.addEventListener('click', async () => {
                  const ticket = await BookingService.createSimulatedBooking({
                    schedule,
                    selectedSeats,
                    passenger: { fullName, phone, email, gender, notes },
                    paymentMethodId: selectedPayment
                  });
                  close();
                  ctx.setActiveTicketRef(ticket.reference);
                  showToast(`Digital pass ${ticket.reference} saved to IndexedDB.`, 'success');
                  navigate('/tickets');
                });
              }
            });
          });
        }
      };

      continueBtn?.addEventListener('click', () => {
        if (selectedSeats.length === 0) {
          showToast('Please select at least one seat on the coach layout first.', 'error');
          return;
        }
        step = 'checkout';
        renderStep();
      });

      tabSeats?.addEventListener('click', () => {
        step = 'seats';
        renderStep();
      });

      tabCheckout?.addEventListener('click', () => {
        if (selectedSeats.length === 0) {
          showToast('Select at least one seat before proceeding to passenger details.', 'error');
          return;
        }
        step = 'checkout';
        renderStep();
      });

      updateSummary();
      renderStep();
    }
  };
}
