export default function Header({ currentView, setCurrentView, user, onLogout, onLogin }) {
  return (
    <header className="header">
      <div className="header-content">
        <h1 className="logo">🎾 CourtBook</h1>
        <nav className="nav">
          <button
            className={`nav-btn ${currentView === 'courts' ? 'active' : ''}`}
            onClick={() => setCurrentView('courts')}
          >
            Courts
          </button>
          <button
            className={`nav-btn ${currentView === 'bookings' ? 'active' : ''}`}
            onClick={() => setCurrentView('bookings')}
          >
            My Bookings
          </button>
          {user ? (
            <button className="nav-btn" onClick={onLogout}>Logout</button>
          ) : (
            <button className="nav-btn auth-btn" onClick={onLogin}>Login</button>
          )}
        </nav>
      </div>
    </header>
  );
}