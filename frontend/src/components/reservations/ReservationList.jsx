import React, { useState } from 'react';
import ReservationCard from './ReservationCard';

const ReservationList = ({
  reservations = [],
  onOpenReceipt,
  onCancelReservation,
  onOpenBookingModal
}) => {
  const [filter, setFilter] = useState('All');
  const filtersList = ['All', 'Confirmed', 'Completed', 'Cancelled'];

  const filteredReservations = reservations.filter((r) => {
    if (filter === 'All') return true;
    return r.status === filter;
  });

  return (
    <section className="reservations-list-section">
      <div className="filter-pills-row margin-bottom">
        <span className="filter-label">Status Filter:</span>
        {filtersList.map((st) => (
          <button
            key={st}
            type="button"
            className={`pill-btn ${filter === st ? 'active' : ''}`}
            onClick={() => setFilter(st)}
          >
            {st} ({st === 'All' ? reservations.length : reservations.filter((r) => r.status === st).length})
          </button>
        ))}
      </div>

      {filteredReservations.length > 0 ? (
        <div className="reservations-grid">
          {filteredReservations.map((resItem) => (
            <ReservationCard
              key={resItem._id}
              reservation={resItem}
              onOpenReceipt={onOpenReceipt}
              onCancel={onCancelReservation}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state-card">
          <i className="fa-solid fa-calendar-xmark"></i>
          <h3>No Reservations Found</h3>
          <p>No table bookings match the selected status filter.</p>
          <button className="btn-primary" onClick={onOpenBookingModal}>
            <i className="fa-solid fa-plus"></i> Book a Table Now
          </button>
        </div>
      )}
    </section>
  );
};

export default ReservationList;
