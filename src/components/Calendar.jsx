import { useState } from 'react';
import { timeSlots } from '../data/mockData';
import { isSlotBooked } from '../utils/storage';

export default function Calendar({ court, onSelectSlot, onBack }) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const getNextDays = () => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      days.push({
        value: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      });
    }
    return days;
  };

  const formatDisplayDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  return (
    <div className="calendar-view">
      <button className="btn-back" onClick={onBack}>← Back to Courts</button>

      <div className="court-header">
        <span className="court-icon-large">{court.image}</span>
        <div>
          <h2>{court.name}</h2>
          <p>{court.address} • {court.surface}</p>
        </div>
      </div>

      <div className="date-selector">
        <h3>Select Date</h3>
        <div className="date-options">
          {getNextDays().map(day => (
            <button
              key={day.value}
              className={`date-btn ${selectedDate === day.value ? 'active' : ''}`}
              onClick={() => setSelectedDate(day.value)}
            >
              {day.label}
            </button>
          ))}
        </div>
      </div>

      <div className="time-slots">
        <h3>Available Times for {formatDisplayDate(selectedDate)}</h3>
        <div className="slots-grid">
          {timeSlots.map(time => {
            const booked = isSlotBooked(court.id, selectedDate, time);
            return (
              <button
                key={time}
                className={`slot-btn ${booked ? 'booked' : 'available'}`}
                disabled={booked}
                onClick={() => onSelectSlot({ court, date: selectedDate, time })}
              >
                {booked ? 'Booked' : time}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}