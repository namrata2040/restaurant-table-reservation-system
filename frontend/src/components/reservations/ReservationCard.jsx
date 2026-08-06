import React from 'react';

const ReservationCard = ({ reservation, onOpenReceipt, onCancel }) => {
  return (
    <div className="reservation-card-item">
      <div className="res-card-header">
        <div>
          <h4>{reservation.restaurantName}</h4>
          <p className="res-location">
            <i className="fa-solid fa-location-dot"></i> {reservation.location}
          </p>
        </div>
        <span className={`status-badge ${reservation.status.toLowerCase()}`}>
          <i className="fa-solid fa-circle"></i> {reservation.status}
        </span>
      </div>

      <div className="res-card-body">
        <div className="res-detail-pill">
          <i className="fa-solid fa-calendar"></i>
          <span>{reservation.date}</span>
        </div>
        <div className="res-detail-pill">
          <i className="fa-solid fa-clock"></i>
          <span>{reservation.time}</span>
        </div>
        <div className="res-detail-pill">
          <i className="fa-solid fa-users"></i>
          <span>{reservation.guests} Guests</span>
        </div>
        <div className="res-detail-pill">
          <i className="fa-solid fa-chair"></i>
          <span>{reservation.tableNo}</span>
        </div>
      </div>

      <div className="res-card-footer">
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => onOpenReceipt(reservation)}
        >
          <i className="fa-solid fa-receipt"></i> Details
        </button>
        {reservation.status !== 'Cancelled' && (
          <button
            type="button"
            className="btn-danger btn-sm"
            onClick={() => onCancel(reservation._id || reservation.id)}
          >
            <i className="fa-solid fa-ban"></i> Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default ReservationCard;
