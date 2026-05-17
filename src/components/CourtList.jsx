export default function CourtList({ courts, onSelectCourt }) {
  return (
    <section className="court-list">
      <h2>Available Courts</h2>
      <div className="courts-grid">
        {courts.map(court => (
          <div key={court.id} className="court-card">
            <div className="court-icon">{court.image}</div>
            <div className="court-info">
              <h3>{court.name}</h3>
              <p className="court-address">{court.address}</p>
              <div className="court-meta">
                <span className="surface-badge">{court.surface}</span>
                <span className="court-count">{court.courts} courts</span>
              </div>
            </div>
            <button
              className="btn-primary"
              onClick={() => onSelectCourt(court)}
            >
              Book Now
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}