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
    return (r.status || '').toLowerCase() === filter.toLowerCase();
  });

  return (
    <section className="reservations-list-section">
      <div className="reservations-header-card">
        <div className="reservations-header-left">
          <h2><i className="fa-solid fa-calendar-check"></i> My Table Reservations</h2>
          <p>Manage your active bookings, view digital receipts, and track past dining experiences.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => onOpenBookingModal()}>
          <i className="fa-solid fa-plus"></i> Reserve New Table
        </button>
      </div>

      <div className="filter-pills-row margin-bottom">
        <span className="filter-label">Filter Status:</span>
        {filtersList.map((st) => (
          <button
            key={st}
            type="button"
            className={`pill-btn ${filter === st ? 'active' : ''}`}
            onClick={() => setFilter(st)}
          >
            {st} ({st === 'All' ? reservations.length : reservations.filter((r) => (r.status || '').toLowerCase() === st.toLowerCase()).length})
          </button>
        ))}
      </div>

      {filteredReservations.length > 0 ? (
        <div className="reservations-grid">
          {filteredReservations.map((resItem) => (
            <ReservationCard
              key={resItem._id || resItem.id}
              reservation={resItem}
              onOpenReceipt={onOpenReceipt}
              onCancel={onCancelReservation}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state-card">
          <div className="empty-icon-circle">
            <i className="fa-solid fa-calendar-xmark"></i>
          </div>
          <h3>No Reservations Found</h3>
          <p>You don't have any table bookings matching the "{filter}" filter.</p>
          <button className="btn-primary" onClick={() => onOpenBookingModal()}>
            <i className="fa-solid fa-utensils"></i> Book a Table Now
          </button>
        </div>
      )}
    </section>
  );
};

export default ReservationList;
