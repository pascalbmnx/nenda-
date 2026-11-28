import { StorageService } from './storage.js';

export const PAYMENT_METHODS = [
  {
    id: 'mpesa',
    name: 'M-Pesa (Vodacom)',
    short: 'M-Pesa',
    color: '#DC2626',
    prefixHint: '074 / 075 / 076'
  },
  {
    id: 'airtel',
    name: 'Airtel Money',
    short: 'Airtel Money',
    color: '#E11D48',
    prefixHint: '068 / 069 / 078'
  },
  {
    id: 'mixx',
    name: 'Mixx by Yas (Tigo)',
    short: 'Mixx by Yas',
    color: '#2563EB',
    prefixHint: '065 / 067 / 071'
  },
  {
    id: 'halopesa',
    name: 'HaloPesa (Halotel)',
    short: 'HaloPesa',
    color: '#EA580C',
    prefixHint: '061 / 062'
  },
  {
    id: 'cash',
    name: 'Cash at Terminal (Simulated)',
    short: 'Cash at Terminal',
    color: '#059669',
    prefixHint: 'Pay at boarding desk'
  }
];

export const BookingService = {
  formatTzs(amount) {
    return `TZS ${Number(amount || 0).toLocaleString('en-US')}`;
  },

  validateTanzanianPhone(phone) {
    const cleaned = String(phone || '').replace(/[\s\-()]/g, '');
    // Matches +2556XXXXXXXX, +2557XXXXXXXX, 2556/7XXXXXXXX, or 06/07XXXXXXXX
    const tzRegex = /^(?:\+?255|0)(6[125789]|7[13456789])\d{7}$/;
    return tzRegex.test(cleaned);
  },

  validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  },

  calculateFare(selectedSeats = []) {
    const ticketSubtotal = selectedSeats.reduce((sum, s) => sum + s.priceTzs, 0);
    const serviceFee = ticketSubtotal > 0 ? Math.max(1000, Math.round((ticketSubtotal * 0.025) / 100) * 100) : 0;
    const totalAmount = ticketSubtotal + serviceFee;
    return {
      seatCount: selectedSeats.length,
      ticketSubtotal,
      serviceFee,
      totalAmount
    };
  },

  generateReference() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'NENDA-TZ-';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  },

  async createSimulatedBooking({ schedule, selectedSeats, passenger, paymentMethodId }) {
    const fare = this.calculateFare(selectedSeats);
    const reference = this.generateReference();
    const payment = PAYMENT_METHODS.find((p) => p.id === paymentMethodId) || PAYMENT_METHODS[0];
    const seatIds = selectedSeats.map((s) => s.id);

    const ticket = {
      id: reference,
      reference,
      scheduleId: schedule.id,
      fromId: schedule.fromId,
      toId: schedule.toId,
      fromCity: schedule.fromCity,
      toCity: schedule.toCity,
      fromCode: schedule.fromCode,
      toCode: schedule.toCode,
      fromTerminal: schedule.fromTerminal,
      toTerminal: schedule.toTerminal,
      date: schedule.date,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      durationMin: schedule.durationMin,
      distanceKm: schedule.distanceKm,
      operatorId: schedule.operatorId,
      operatorName: schedule.operatorName,
      categoryName: schedule.categoryName,
      seats: seatIds,
      passenger: {
        fullName: passenger.fullName.trim(),
        phone: passenger.phone.trim(),
        email: passenger.email.trim(),
        gender: passenger.gender || 'unspecified',
        notes: passenger.notes ? passenger.notes.trim() : ''
      },
      fare,
      paymentMethod: payment.name,
      paymentSimulationStatus: 'Simulated Payment Verified (Local Demo Only)',
      ticketStatus: 'active',
      journeyStageIndex: 0,
      createdAt: new Date().toISOString()
    };

    StorageService.occupySeats(schedule.id, seatIds);
    await StorageService.saveTicket(ticket);

    StorageService.addNotification({
      title: `Simulated Booking Confirmed (${reference})`,
      titleSw: `Uhifadhi wa Majaribio Umethibitishwa (${reference})`,
      body: `${schedule.fromCity} → ${schedule.toCity} · Seat ${seatIds.join(', ')}`,
      bodySw: `${schedule.fromCity} → ${schedule.toCity} · Kiti ${seatIds.join(', ')}`
    });

    return ticket;
  },

  async updateTicketStage(ticketId, stageIndex) {
    const tickets = await StorageService.getTickets();
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) return null;
    ticket.journeyStageIndex = Math.max(0, Math.min(7, stageIndex));
    if (ticket.journeyStageIndex === 7) {
      ticket.ticketStatus = 'completed';
    } else if (ticket.ticketStatus === 'completed') {
      ticket.ticketStatus = 'active';
    }
    await StorageService.saveTicket(ticket);
    return ticket;
  },

  async cancelTicket(ticketId) {
    const tickets = await StorageService.getTickets();
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) return null;
    ticket.ticketStatus = 'cancelled';
    StorageService.releaseSeats(ticket.scheduleId, ticket.seats);
    await StorageService.saveTicket(ticket);
    return ticket;
  }
};
