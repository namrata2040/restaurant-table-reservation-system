import React from 'react';
import Modal from '../common/Modal';

const ReceiptModal = ({ reservation, onClose }) => {
  if (!reservation) return null;

  return (
    <Modal title="Booking Receipt" icon="fa-solid fa-receipt" onClose={onClose} customClass="receipt-box">
      <div className="receipt-content">
        <div className="receipt-badge">
          <span className={`status-badge ${reservation.status.toLowerCase()}`}>
            {reservation.status}
          </span>
        </div>
        <h3>{reservation.restaurantName}</h3>
        <p className="receipt-location"><i className="fa-solid fa-location-dot"></i> {reservation.location}</p>

        <div className="receipt-table">
          <div className="receipt-row">
            <span>Reservation ID:</span>
            <strong>{reservation._id}</strong>
          </div>
          <div className="receipt-row">
            <span>Date:</span>
            <strong>{reservation.date}</strong>
          </div>
          <div className="receipt-row">
            <span>Time:</span>
            <strong>{reservation.time} ({reservation.meal || 'Dinner'})</strong>
          </div>
          <div className="receipt-row">
            <span>Party Size:</span>
            <strong>{reservation.guests} Guests</strong>
          </div>
          <div className="receipt-row">
            <span>Assigned Table:</span>
            <strong>{reservation.tableNo}</strong>
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn-primary full-width" onClick={onClose}>
          Close Receipt
        </button>
      </div>
    </Modal>
  );
};

export default ReceiptModal;
