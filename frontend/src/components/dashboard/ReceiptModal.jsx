import React from 'react';
import Modal from '../common/Modal';

const ReceiptModal = ({ reservation, onClose }) => {
  if (!reservation) return null;

  return (
    <Modal title="Official Booking Receipt" icon="fa-solid fa-receipt" onClose={onClose} customClass="receipt-modal-card">
      <div className="receipt-content">
        <div className="receipt-brand-header">
          <div className="receipt-logo">
            <i className="fa-solid fa-utensils"></i>
            <span>Fork & Seat</span>
          </div>
          <span className={`status-badge ${reservation.status ? reservation.status.toLowerCase() : 'confirmed'}`}>
            {reservation.status || 'Confirmed'}
          </span>
        </div>

        <div className="receipt-venue-banner">
          <h3>{reservation.restaurantName}</h3>
          <p><i className="fa-solid fa-location-dot"></i> {reservation.location}</p>
        </div>

        <div className="receipt-details-table">
          <div className="receipt-detail-row">
            <span className="label">Reservation Ref ID:</span>
            <span className="value code">{reservation._id || reservation.id}</span>
          </div>
          <div className="receipt-detail-row">
            <span className="label">Guest Name / Account:</span>
            <span className="value">{reservation.userUsername || reservation.userId || 'Guest'}</span>
          </div>
          <div className="receipt-detail-row">
            <span className="label">Reservation Date:</span>
            <span className="value">{reservation.date}</span>
          </div>
          <div className="receipt-detail-row">
            <span className="label">Meal & Time Slot:</span>
            <span className="value">{reservation.meal || 'Dinner'} @ {reservation.time}</span>
          </div>
          <div className="receipt-detail-row">
            <span className="label">Party Size:</span>
            <span className="value">{reservation.guests} Guests</span>
          </div>
          <div className="receipt-detail-row">
            <span className="label">Assigned Table:</span>
            <span className="value highlight">{reservation.tableNo || 'Table No. 04'}</span>
          </div>
        </div>

        <div className="receipt-footer-note">
          <p><i className="fa-solid fa-shield-halved"></i> Present this digital receipt upon arrival at the venue host stand.</p>
        </div>
      </div>

      <div className="modal-footer">
        <button type="button" className="btn-secondary" onClick={() => window.print()}>
          <i className="fa-solid fa-print"></i> Print Receipt
        </button>
        <button type="button" className="btn-primary" onClick={onClose}>
          Done
        </button>
      </div>
    </Modal>
  );
};

export default ReceiptModal;
