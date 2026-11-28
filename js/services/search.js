import { generateSchedulesForRoute, POPULAR_ROUTES } from '../data/routes.js';
import { getDestinationById } from '../data/destinations.js';
import { StorageService } from './storage.js';

export const SearchService = {
  searchBuses({ fromId, toId, date, passengers = 1 }) {
    const occupiedMap = StorageService.getOccupiedSeatsMap();
    return generateSchedulesForRoute(fromId, toId, date, occupiedMap).map((bus) => ({
      ...bus,
      meetsPassengerCount: bus.availableSeats >= passengers
    }));
  },

  applyFilters(schedules, filters) {
    let list = [...schedules];

    if (filters.maxPrice) {
      list = list.filter((b) => b.priceTzs <= Number(filters.maxPrice));
    }

    if (filters.periods && filters.periods.length > 0) {
      list = list.filter((b) => filters.periods.includes(b.period));
    }

    if (filters.operators && filters.operators.length > 0) {
      list = list.filter((b) => filters.operators.includes(b.operatorId));
    }

    if (filters.categories && filters.categories.length > 0) {
      list = list.filter((b) => filters.categories.includes(b.categoryId));
    }

    if (filters.minSeats && Number(filters.minSeats) > 1) {
      list = list.filter((b) => b.availableSeats >= Number(filters.minSeats));
    }

    switch (filters.sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.priceTzs - b.priceTzs);
        break;
      case 'price-desc':
        list.sort((a, b) => b.priceTzs - a.priceTzs);
        break;
      case 'duration-asc':
        list.sort((a, b) => a.durationMin - b.durationMin);
        break;
      case 'rating-desc':
        list.sort((a, b) => b.operatorRating - a.operatorRating);
        break;
      case 'departure-asc':
      default:
        list.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
        break;
    }

    return list;
  },

  getSmartRouteSuggestions() {
    const recent = StorageService.getRecentSearches();
    if (recent.length === 0) {
      return POPULAR_ROUTES.slice(0, 4).map((r) => ({
        ...r,
        fromCity: getDestinationById(r.from),
        toCity: getDestinationById(r.to),
        reason: 'Most booked Tanzanian corridor',
        reasonSw: 'Njia inayotumika zaidi Tanzania'
      }));
    }

    const last = recent[0];
    const related = POPULAR_ROUTES.filter(
      (r) => (r.from === last.fromId || r.to === last.toId || r.from === last.toId) &&
        !(r.from === last.fromId && r.to === last.toId)
    );
    const pool = related.length >= 4
      ? related.slice(0, 4)
      : [...related, ...POPULAR_ROUTES.filter((r) => !related.includes(r))].slice(0, 4);

    return pool.map((r) => ({
      ...r,
      fromCity: getDestinationById(r.from),
      toCity: getDestinationById(r.to),
      reason: r.from === last.fromId || r.to === last.toId
        ? `Based on your search from ${getDestinationById(last.fromId).city}`
        : 'Popular connecting corridor',
      reasonSw: r.from === last.fromId || r.to === last.toId
        ? `Kulingana na utafutaji wako wa ${getDestinationById(last.fromId).city}`
        : 'Njia maarufu inayounganisha mikoa'
    }));
  }
};
