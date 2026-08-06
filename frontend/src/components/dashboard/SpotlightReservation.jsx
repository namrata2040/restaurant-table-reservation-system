import React from 'react';

const SpotlightReservation = ({
  reservation,
  onViewAll,
  onOpenReceipt,
  onCancelReservation,
  onOpenBookingModal,
  totalReservationsCount = 0
}) => {
  return (
    <section className="reservation-section">
      <div className="section-header-flex">
        <h2>Upcoming Reservation Spotlight</h2>
        {totalReservationsCount > 0 && (
          <button className="text-link-btn" onClick={onViewAll}>
            View All ({totalReservationsCount}) <i className="fa-solid fa-arrow-right"></i>
          </button>
        )}
      </div>

      {reservation ? (
        <div className="reservation-box" id="reservationBox">
          <img
            src={reservation.image || "/royalSpice.png"}
            className="reservation-img"
            alt="Restaurant"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/royalSpice.png";
            }}
          />
          <div className="reservation-details">
            <div className="status-badge-row">
              <span className={`status-badge ${reservation.status.toLowerCase()}`}>
                <i className="fa-solid fa-circle"></i> {reservation.status}
              </span>
              <span className="table-badge">{reservation.tableNo}</span>
            </div>

            <h3 id="restaurantName">{reservation.restaurantName}</h3>
            <p><i className="fa-solid fa-location-dot"></i> {reservation.location}</p>
            <p><i className="fa-solid fa-calendar"></i> {reservation.date} ({reservation.meal || 'Dinner'})</p>
            <p><i className="fa-solid fa-clock"></i> {reservation.time}</p>
            <p><i className="fa-solid fa-users"></i> {reservation.guests} Guests</p>

            <div className="reservation-buttons">
              <button
                type="button"
                className="btn-primary"
                onClick={() => onOpenReceipt(reservation)}
              >
                <i className="fa-solid fa-receipt"></i> View Receipt
              </button>
              {reservation.status !== 'Cancelled' && (
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => onCancelReservation(reservation._id || reservation.id)}
                >
                  <i className="fa-solid fa-ban"></i> Cancel Booking
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-state-card">
          <i className="fa-solid fa-calendar-plus"></i>
          <h3>No Active Reservations</h3>
          <p>You haven't placed any table reservations yet. Book a table at your favorite restaurant now!</p>
          <button className="btn-primary" onClick={() => onOpenBookingModal()}>
            <i className="fa-solid fa-plus"></i> Book Table Now
          </button>
        </div>
      )}
    </section>
  );
};

export default SpotlightReservation;
