const STORAGE_KEY = 'courtbook_bookings';

export function getBookings() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveBooking(booking) {
  const bookings = getBookings();
  const courtId = booking.courtId ?? booking.court?.id;
  bookings.push({ ...booking, courtId, id: Date.now(), status: 'confirmed' });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  return bookings;
}

export function cancelBooking(bookingId) {
  const bookings = getBookings().filter(b => b.id !== bookingId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  return bookings;
}

export function isSlotBooked(courtId, date, time) {
  const bookings = getBookings();
  return bookings.some(b => b.courtId === courtId && b.date === date && b.time === time);
}