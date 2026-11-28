import { generateSeatMapForSchedule } from '../data/buses.js';
import { t } from '../data/i18n.js';
import { BookingService } from '../services/booking.js';
import { icon } from './icons.js';

export function renderSeatSelector({ schedule, occupiedSeats, selectedSeatIds, lang }) {
  const rows = generateSeatMapForSchedule(schedule, occupiedSeats);

  const renderSeatButton = (seat) => {
    const isSelected = selectedSeatIds.includes(seat.id);
    const stateClass = seat.isOccupied
      ? 'is-occupied'
      : isSelected
        ? 'is-selected'
        : seat.isPremium
          ? 'is-premium'
          : '';

    const label = seat.isOccupied
      ? `${seat.id} ${t('seatOccupied', lang)}`
      : `${seat.id} ${BookingService.formatTzs(seat.priceTzs)}`;

    return `
      <button
        type="button"
        class="seat-btn ${stateClass}"
        data-seat-id="${seat.id}"
        data-seat-price="${seat.priceTzs}"
        ${seat.isOccupied ? 'disabled aria-disabled="true"' : ''}
        aria-pressed="${isSelected ? 'true' : 'false'}"
        aria-label="${label}"
        title="${label}"
      >
        <span>${seat.id}</span>
        <span style="font-size:0.62rem;opacity:0.78;font-weight:500;">
          ${seat.isOccupied ? '—' : seat.isPremium ? 'VIP' : 'STD'}
        </span>
      </button>
    `;
  };

  const rowsHtml = rows
    .map((row) => {
      if (row.layout === '2-1') {
        return `
          <div class="seat-row layout-2-1" role="group" aria-label="Row ${row.rowNumber}">
            ${renderSeatButton(row.seats[0])}
            ${renderSeatButton(row.seats[1])}
            <span class="aisle-label">${row.rowNumber}</span>
            ${renderSeatButton(row.seats[2])}
          </div>
        `;
      }
      return `
        <div class="seat-row layout-2-2" role="group" aria-label="Row ${row.rowNumber}">
          ${renderSeatButton(row.seats[0])}
          ${renderSeatButton(row.seats[1])}
          <span class="aisle-label">${row.rowNumber}</span>
          ${renderSeatButton(row.seats[2])}
          ${renderSeatButton(row.seats[3])}
        </div>
      `;
    })
    .join('');

  return `
    <div>
      <div class="seat-legend">
        <span class="legend-item"><span class="legend-swatch"></span>${t('seatAvailable', lang)}</span>
        <span class="legend-item"><span class="legend-swatch is-premium"></span>${t('seatPremium', lang)}</span>
        <span class="legend-item"><span class="legend-swatch is-selected"></span>${t('seatSelected', lang)}</span>
        <span class="legend-item"><span class="legend-swatch is-occupied"></span>${t('seatOccupied', lang)}</span>
      </div>

      <div class="coach-chassis">
        <div class="coach-cockpit">
          <span class="cockpit-badge">
            ${icon('arrowRight', 15)}
            ${t('frontDoorLabel', lang)}
          </span>
          <span style="font-size:0.75rem;color:var(--text-muted);font-weight:600;">
            ${schedule.layout} Cabin
          </span>
          <span class="cockpit-badge">
            ${icon('wheel', 16)}
            ${t('driverLabel', lang)}
          </span>
        </div>

        <div class="seat-grid">
          ${rowsHtml}
        </div>
      </div>
    </div>
  `;
}
