import { useState, useEffect } from 'react';
import { api } from '../api';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [showConfirm, setShowConfirm] = useState(null);

  useEffect(() => {
    api.getBookings().then(setBookings).catch(console.error);
  }, []);

  const handleCancel = async (bookingId) => {
    try {
      await api.cancelBooking(bookingId);
      setBookings(bookings.filter(b => b.id !== bookingId));
      setShowConfirm(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const formatDuration = (hours) => {
    return hours === 1 ? '1 hour' : hours === 1.5 ? '1.5 hours' : '2 hours';
  };

  return (
    <section className="my-bookings">
      <h2>My Bookings</h2>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <p>No bookings yet.</p>
          <p>Go to Courts to book your first game!</p>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map(booking => (
            <div key={booking.id} className="booking-card">
              <div className="booking-info">
                <h3>{booking.court_name}</h3>
                <p className="booking-date">{formatDate(booking.date)}</p>
                <p className="booking-time">{booking.time} • {formatDuration(booking.duration)}</p>
                <span className="surface-badge">{booking.surface}</span>
              </div>
              <div className="booking-actions">
                <span className="status-badge confirmed">Confirmed</span>
                <button
                  className="btn-cancel"
                  onClick={() => setShowConfirm(booking.id)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal confirm-modal">
            <h3>Cancel Booking?</h3>
            <p>Are you sure you want to cancel this booking?</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowConfirm(null)}>
                Keep Booking
              </button>
              <button className="btn-danger" onClick={() => handleCancel(showConfirm)}>
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}