import React from 'react';

const getVenueImage = (name) => {
  const lower = (name || '').toLowerCase();
  if (lower.includes('italian')) return '/royalSpice.png';
  if (lower.includes('sushi') || lower.includes('tokyo')) return '/sushiBar.jpg';
  if (lower.includes('mariachi') || lower.includes('mexican')) return '/mexicanGrill.jpg';
  return '/royalSpice.png';
};

const ReservationCard = ({ reservation, onOpenReceipt, onCancel }) => {
  const venueImg = getVenueImage(reservation.restaurantName);

  return (
    <div className="reservation-card-item">
      <div className="res-card-top-bar">
        <div className="res-card-thumb-wrapper">
          <img
            src={venueImg}
            alt={reservation.restaurantName}
            className="res-card-thumb"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/royalSpice.png';
            }}
          />
        </div>
        <div className="res-card-header-info">
          <div className="res-card-title-row">
            <h4>{reservation.restaurantName}</h4>
            <span className={`status-badge ${reservation.status ? reservation.status.toLowerCase() : 'confirmed'}`}>
              <i className="fa-solid fa-circle"></i> {reservation.status}
            </span>
          </div>
          <p className="res-location">
            <i className="fa-solid fa-location-dot"></i> {reservation.location}
          </p>
        </div>
      </div>

      <div className="res-card-body">
        <div className="res-detail-pill">
          <i className="fa-solid fa-calendar-day"></i>
          <span>{reservation.date}</span>
        </div>
        <div className="res-detail-pill">
          <i className="fa-solid fa-clock"></i>
          <span>{reservation.time} ({reservation.meal || 'Dinner'})</span>
        </div>
        <div className="res-detail-pill">
          <i className="fa-solid fa-users"></i>
          <span>{reservation.guests} Guests</span>
        </div>
        <div className="res-detail-pill table-no-pill">
          <i className="fa-solid fa-chair"></i>
          <span>{reservation.tableNo || 'Table No. 02'}</span>
        </div>
      </div>

      <div className="res-card-footer">
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => onOpenReceipt(reservation)}
        >
          <i className="fa-solid fa-receipt"></i> View Receipt
        </button>
        {reservation.status !== 'Cancelled' && (
          <button
            type="button"
            className="btn-danger btn-sm"
            onClick={() => onCancel(reservation._id || reservation.id)}
          >
            <i className="fa-solid fa-ban"></i> Cancel Booking
          </button>
        )}
      </div>
    </div>
  );
};

export default ReservationCard;
