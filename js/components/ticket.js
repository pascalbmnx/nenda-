import { t } from '../data/i18n.js';
import { BookingService } from '../services/booking.js';
import { icon } from './icons.js';
import { escapeHtml, showToast } from './notifications.js';

export function buildQrSvg(payload) {
  if (typeof window.qrcode === 'function') {
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(payload);
      qr.make();
      return qr.createSvgTag({ scalable: true, margin: 2 });
    } catch {
      // fallback below
    }
  }

  // Deterministic vector matrix fallback if offline before CDN cache
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash * 33 + payload.charCodeAt(i)) >>> 0;
  }
  const cells = [];
  const size = 15;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inFinder =
        (x < 4 && y < 4) ||
        (x >= size - 4 && y < 4) ||
        (x < 4 && y >= size - 4);
      const on = inFinder || ((hash >> ((x + y * size) % 24)) ^ (x * 7 + y * 13)) % 3 === 0;
      if (on) {
        cells.push(`<rect x="${x + 1}" y="${y + 1}" width="1" height="1" fill="#0B1426" />`);
      }
    }
  }
  return `<svg viewBox="0 0 ${size + 2} ${size + 2}" xmlns="http://www.w3.org/2000/svg">${cells.join('')}</svg>`;
}

export function renderDigitalTicket(ticket, lang = 'en') {
  const qrPayload = JSON.stringify({
    ref: ticket.reference,
    route: `${ticket.fromCode}-${ticket.toCode}`,
    date: ticket.date,
    time: ticket.departureTime,
    seats: ticket.seats,
    passenger: ticket.passenger.fullName,
    mode: 'SIMULATED_LOCAL_PASS'
  });

  const qrSvg = buildQrSvg(qrPayload);

  return `
    <article class="boarding-pass" data-ticket-ref="${escapeHtml(ticket.reference)}">
      <div class="boarding-pass-header">
        <div>
          <div style="font-size:0.78rem;color:#93C5FD;font-weight:600;letter-spacing:0.04em;">
            NENDA DIGITAL BOARDING PASS · ${escapeHtml(ticket.operatorName)}
          </div>
          <h3 style="color:#ffffff;font-size:1.4rem;margin-top:4px;">
            ${escapeHtml(ticket.fromCity)} (${escapeHtml(ticket.fromCode)}) → ${escapeHtml(ticket.toCity)} (${escapeHtml(ticket.toCode)})
          </h3>
          <div style="font-size:0.82rem;color:#CBD5E1;margin-top:4px;">
            ${escapeHtml(ticket.paymentSimulationStatus)}
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.74rem;color:#93C5FD;">Booking Reference</div>
          <div class="mono" style="font-size:1.15rem;font-weight:700;color:#ffffff;">${escapeHtml(ticket.reference)}</div>
          <div style="font-size:0.78rem;color:#E2E8F0;margin-top:2px;text-transform:capitalize;">
            Status: ${escapeHtml(ticket.ticketStatus)}
          </div>
        </div>
      </div>

      <div class="boarding-pass-body">
        <div>
          <div class="boarding-pass-grid">
            <div>
              <div class="bp-field-label">Passenger</div>
              <div class="bp-field-value">${escapeHtml(ticket.passenger.fullName)}</div>
            </div>
            <div>
              <div class="bp-field-label">Departure Date</div>
              <div class="bp-field-value tabular-nums">${escapeHtml(ticket.date)}</div>
            </div>
            <div>
              <div class="bp-field-label">Departure Time</div>
              <div class="bp-field-value tabular-nums">${escapeHtml(ticket.departureTime)}</div>
            </div>
            <div>
              <div class="bp-field-label">Seat Number(s)</div>
              <div class="bp-field-value mono" style="color:var(--accent-primary);">${escapeHtml(ticket.seats.join(', '))}</div>
            </div>
            <div>
              <div class="bp-field-label">Coach Class</div>
              <div class="bp-field-value">${escapeHtml(ticket.categoryName)}</div>
            </div>
            <div>
              <div class="bp-field-label">Total Simulated Fare</div>
              <div class="bp-field-value tabular-nums">${BookingService.formatTzs(ticket.fare.totalAmount)}</div>
            </div>
          </div>

          <div class="boarding-pass-divider"></div>

          <div class="boarding-pass-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
            <div>
              <div class="bp-field-label">Departure Terminal</div>
              <div class="bp-field-value" style="font-size:0.88rem;">${escapeHtml(ticket.fromTerminal)}</div>
            </div>
            <div>
              <div class="bp-field-label">Arrival Terminal</div>
              <div class="bp-field-value" style="font-size:0.88rem;">${escapeHtml(ticket.toTerminal)}</div>
            </div>
          </div>
        </div>

        <div class="qr-panel">
          <div class="qr-canvas-box anim-qr-reveal">${qrSvg}</div>
          <div class="mono" style="font-size:0.74rem;font-weight:600;">${escapeHtml(ticket.reference)}</div>
          <div style="font-size:0.7rem;color:#475569;text-align:center;">
            ${t('saveOffline', lang)}
          </div>
        </div>
      </div>

      <div class="no-print" style="padding:14px 24px;background:var(--bg-surface-subtle);border-top:1px solid var(--border-hairline);display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-primary btn-sm" data-ticket-pdf="${escapeHtml(ticket.reference)}">
            ${icon('download', 15)} ${t('downloadPdf', lang)}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-ticket-print="${escapeHtml(ticket.reference)}">
            ${icon('printer', 15)} ${t('printTicket', lang)}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-ticket-copy="${escapeHtml(ticket.reference)}">
            ${icon('copy', 15)} ${t('copyReference', lang)}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-ticket-share="${escapeHtml(ticket.reference)}">
            ${icon('share', 15)} ${t('shareJourney', lang)}
          </button>
        </div>
        <span style="font-size:0.76rem;color:var(--text-muted);">
          Local Demo Ticket · Stored in IndexedDB
        </span>
      </div>
    </article>
  `;
}

export async function downloadTicketPdf(ticket) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast('PDF engine offline — opening print dialog instead.', 'info');
    window.print();
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFillColor(11, 20, 38);
  doc.rect(14, 14, 182, 34, 'F');

  doc.setTextColor(147, 197, 253);
  doc.setFontSize(9);
  doc.text('NENDA TANZANIA · DIGITAL BOARDING PASS (LOCAL SIMULATION)', 20, 24);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text(`${ticket.fromCity} (${ticket.fromCode})  ->  ${ticket.toCity} (${ticket.toCode})`, 20, 34);

  doc.setFontSize(10);
  doc.text(`Ref: ${ticket.reference}   |   Operator: ${ticket.operatorName}`, 20, 42);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);

  const lines = [
    ['Passenger Name', ticket.passenger.fullName],
    ['Phone Number', ticket.passenger.phone],
    ['Departure Date & Time', `${ticket.date} at ${ticket.departureTime}`],
    ['Seat Number(s)', ticket.seats.join(', ')],
    ['Coach Category', ticket.categoryName],
    ['Departure Terminal', ticket.fromTerminal],
    ['Arrival Terminal', ticket.toTerminal],
    ['Ticket Subtotal', BookingService.formatTzs(ticket.fare.ticketSubtotal)],
    ['Service Fee', BookingService.formatTzs(ticket.fare.serviceFee)],
    ['Total Simulated Amount', BookingService.formatTzs(ticket.fare.totalAmount)],
    ['Payment Method', ticket.paymentMethod],
    ['Simulation Notice', ticket.paymentSimulationStatus]
  ];

  let y = 62;
  lines.forEach(([label, val]) => {
    doc.setFont(undefined, 'bold');
    doc.text(`${label}:`, 20, y);
    doc.setFont(undefined, 'normal');
    doc.text(String(val), 72, y);
    y += 9;
  });

  doc.setDrawColor(203, 213, 225);
  doc.line(14, y + 4, 196, y + 4);
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Note: Generated locally by NENDA frontend demo. Not a live operator reservation or financial receipt.',
    20,
    y + 13
  );

  doc.save(`${ticket.reference}.pdf`);
  showToast(`Saved ${ticket.reference}.pdf`, 'success');
}

export async function shareTicketSummary(ticket) {
  const summary = `NENDA Tanzania Journey (${ticket.reference})\n${ticket.fromCity} → ${ticket.toCity}\nDate: ${ticket.date} at ${ticket.departureTime}\nOperator: ${ticket.operatorName}\nSeats: ${ticket.seats.join(', ')}\n(Local Simulation Ticket)`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: `NENDA Ticket ${ticket.reference}`,
        text: summary
      });
      return;
    } catch {
      // user cancelled or fallback to clipboard
    }
  }

  try {
    await navigator.clipboard.writeText(summary);
    showToast('Journey summary copied to clipboard.', 'success');
  } catch {
    showToast('Unable to copy automatically on this browser.', 'error');
  }
}

export function bindTicketActions(container, tickets) {
  container.querySelectorAll('[data-ticket-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ticket = tickets.find((tk) => tk.reference === btn.dataset.ticketPdf);
      if (ticket) downloadTicketPdf(ticket);
    });
  });

  container.querySelectorAll('[data-ticket-print]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  container.querySelectorAll('[data-ticket-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.ticketCopy);
        showToast(`Copied reference ${btn.dataset.ticketCopy}`, 'success');
      } catch {
        showToast('Clipboard permission unavailable.', 'error');
      }
    });
  });

  container.querySelectorAll('[data-ticket-share]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ticket = tickets.find((tk) => tk.reference === btn.dataset.ticketShare);
      if (ticket) shareTicketSummary(ticket);
    });
  });
}
