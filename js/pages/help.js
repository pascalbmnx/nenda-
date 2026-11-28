import { FAQS } from '../data/routes.js';
import { BookingService } from '../services/booking.js';
import { StorageService } from '../services/storage.js';
import { icon } from '../components/icons.js';
import { escapeHtml, showToast } from '../components/notifications.js';

export function renderHelpPage(ctx) {
  const { lang } = ctx;

  const html = `
    <section class="section-tight">
      <div class="container" style="max-width:980px;">
        <div class="section-header">
          <div>
            <div class="section-kicker">Traveler Support &amp; Local Demo FAQ</div>
            <h1 class="section-title">How Can We Help?</h1>
            <p class="section-subtitle">
              Search common questions or submit a validated support inquiry saved locally in your browser.
            </p>
          </div>
        </div>

        <div class="grid-2" style="align-items:start;">
          <!-- Searchable FAQ -->
          <div>
            <div class="field-group" style="margin-bottom:16px;">
              <label class="field-label" for="help-faq-search">Search FAQ Topics</label>
              <input type="search" id="help-faq-search" class="input-control" placeholder="Search offline tickets, payment demo, GPS..." />
            </div>
            <div id="help-faq-list" class="faq-list"></div>
          </div>

          <!-- Validated Local Support Form -->
          <div class="surface-card" style="padding:24px;">
            <h2 style="font-size:1.2rem;">Send Support Message</h2>
            <p style="font-size:0.86rem;margin-top:4px;">Messages are validated and stored locally in browser storage for demonstration.</p>

            <form id="support-form" novalidate style="display:flex;flex-direction:column;gap:14px;margin-top:18px;">
              <div class="field-group">
                <label class="field-label" for="sup-name">Your Name *</label>
                <input type="text" id="sup-name" class="input-control" required />
                <span class="field-error-text" id="sup-err-name" hidden></span>
              </div>

              <div class="field-group">
                <label class="field-label" for="sup-email">Email Address *</label>
                <input type="email" id="sup-email" class="input-control" required />
                <span class="field-error-text" id="sup-err-email" hidden></span>
              </div>

              <div class="field-group">
                <label class="field-label" for="sup-topic">Topic</label>
                <select id="sup-topic" class="select-control">
                  <option value="booking">Simulated Booking &amp; Seats</option>
                  <option value="ticket">Offline Boarding Pass / PDF</option>
                  <option value="tracking">Route Tracking Simulation</option>
                  <option value="other">General Feedback</option>
                </select>
              </div>

              <div class="field-group">
                <label class="field-label" for="sup-message">Message *</label>
                <textarea id="sup-message" class="input-control" rows="4" required style="resize:vertical;"></textarea>
                <span class="field-error-text" id="sup-err-msg" hidden></span>
              </div>

              <button type="submit" class="btn btn-primary">Submit Inquiry</button>
              <div id="sup-success-box" style="padding:12px;border-radius:10px;background:var(--status-success-bg);color:var(--status-success);font-size:0.86rem;font-weight:600;" hidden>
                Your local support message has been recorded. Thank you for testing NENDA.
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;

  return {
    html,
    onMount(root) {
      const faqListEl = root.querySelector('#help-faq-list');

      const renderFaqs = (q = '') => {
        const term = q.trim().toLowerCase();
        const filtered = FAQS.filter(
          (f) =>
            !term ||
            f.q.toLowerCase().includes(term) ||
            f.a.toLowerCase().includes(term) ||
            f.qSw.toLowerCase().includes(term)
        );

        if (filtered.length === 0) {
          faqListEl.innerHTML = `<p style="padding:16px;color:var(--text-muted);">No FAQ entries matched "${escapeHtml(q)}".</p>`;
          return;
        }

        faqListEl.innerHTML = filtered
          .map(
            (faq, i) => `
          <div class="faq-item">
            <button type="button" class="faq-trigger" aria-expanded="${i === 0 ? 'true' : 'false'}" data-help-faq="${i}">
              <span>${escapeHtml(lang === 'sw' ? faq.qSw : faq.q)}</span>
              ${icon('chevronDown', 17)}
            </button>
            <div class="faq-body" ${i === 0 ? '' : 'hidden'}>
              ${escapeHtml(lang === 'sw' ? faq.aSw : faq.a)}
            </div>
          </div>
        `
          )
          .join('');

        faqListEl.querySelectorAll('[data-help-faq]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const body = btn.nextElementSibling;
            const open = btn.getAttribute('aria-expanded') === 'true';
            btn.setAttribute('aria-expanded', open ? 'false' : 'true');
            if (open) body.setAttribute('hidden', '');
            else body.removeAttribute('hidden');
          });
        });
      };

      renderFaqs('');

      root.querySelector('#help-faq-search')?.addEventListener('input', (e) => {
        renderFaqs(e.target.value);
      });

      root.querySelector('#support-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = root.querySelector('#sup-name').value.trim();
        const email = root.querySelector('#sup-email').value.trim();
        const topic = root.querySelector('#sup-topic').value;
        const message = root.querySelector('#sup-message').value.trim();

        const errName = root.querySelector('#sup-err-name');
        const errEmail = root.querySelector('#sup-err-email');
        const errMsg = root.querySelector('#sup-err-msg');

        let ok = true;
        if (name.length < 2) {
          errName.textContent = 'Please enter your name.';
          errName.removeAttribute('hidden');
          ok = false;
        } else errName.setAttribute('hidden', '');

        if (!BookingService.validateEmail(email)) {
          errEmail.textContent = 'Please enter a valid email address.';
          errEmail.removeAttribute('hidden');
          ok = false;
        } else errEmail.setAttribute('hidden', '');

        if (message.length < 10) {
          errMsg.textContent = 'Please enter at least 10 characters.';
          errMsg.removeAttribute('hidden');
          ok = false;
        } else errMsg.setAttribute('hidden', '');

        if (!ok) return;

        StorageService.saveSupportInquiry({ name, email, topic, message });
        root.querySelector('#sup-success-box').removeAttribute('hidden');
        e.target.reset();
        showToast('Support inquiry saved locally.', 'success');
      });
    }
  };
}
