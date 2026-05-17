import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import CourtList from './components/CourtList';
import Calendar from './components/Calendar';
import BookingForm from './components/BookingForm';
import MyBookings from './components/MyBookings';
import AuthModal from './components/AuthModal';
import { api } from './api';
import './App.css';

function AppContent() {
  const { user, logout } = useAuth();
  const [currentView, setCurrentView] = useState('courts');
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [courts, setCourts] = useState([]);
  const [authModal, setAuthModal] = useState(null);
  const [pendingCourt, setPendingCourt] = useState(null);

  useEffect(() => {
    api.getCourts().then(setCourts).catch(console.error);
  }, []);

  const handleSelectCourt = (court) => {
    if (!user) {
      setPendingCourt(court);
      setAuthModal('login');
      return;
    }
    setSelectedCourt(court);
  };

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
  };

  const handleConfirmBooking = async (booking) => {
    try {
      await api.createBooking(booking.court.id, booking.date, booking.time, booking.duration);
      setSelectedSlot(null);
      setSelectedCourt(null);
      setCurrentView('bookings');
      setBookingSuccess(true);
      setTimeout(() => setBookingSuccess(false), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBackToCourts = () => setSelectedCourt(null);

  const renderView = () => {
    if (selectedCourt && !selectedSlot) {
      return (
        <Calendar
          court={selectedCourt}
          onSelectSlot={handleSelectSlot}
          onBack={handleBackToCourts}
        />
      );
    }

    if (currentView === 'courts') {
      return <CourtList courts={courts} onSelectCourt={handleSelectCourt} />;
    }

    if (currentView === 'bookings') {
      if (!user) {
        setAuthModal('login');
        setCurrentView('courts');
        return <CourtList courts={courts} onSelectCourt={handleSelectCourt} />;
      }
      return <MyBookings />;
    }

    return <CourtList courts={courts} onSelectCourt={handleSelectCourt} />;
  };

  return (
    <div className="app">
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        user={user}
        onLogout={logout}
        onLogin={() => setAuthModal('login')}
      />

      <main className="main">
        {bookingSuccess && (
          <div className="success-toast">Booking confirmed successfully!</div>
        )}
        {renderView()}
      </main>

      <footer className="footer">
        <p>© 2026 CourtBook — Tennis Court Booking</p>
      </footer>

      {selectedSlot && (
        <BookingForm
          slot={selectedSlot}
          onConfirm={handleConfirmBooking}
          onCancel={() => setSelectedSlot(null)}
        />
      )}

      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => {
            setAuthModal(null);
            setPendingCourt(null);
          }}
          onSuccess={() => {
            if (pendingCourt) {
              setSelectedCourt(pendingCourt);
              setPendingCourt(null);
            }
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}