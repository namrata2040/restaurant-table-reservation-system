import React, { useState } from 'react';
import Modal from '../common/Modal';

const BookingModal = ({ selectedRestaurant, onClose, onConfirm }) => {
  const today = new Date().toISOString().split('T')[0];

  const [bookingDate, setBookingDate] = useState(today);
  const [bookingTime, setBookingTime] = useState('7:30 PM');
  const [bookingMeal, setBookingMeal] = useState('Dinner');
  const [bookingGuests, setBookingGuests] = useState(2);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      meal: bookingMeal,
      date: bookingDate,
      time: bookingTime,
      guests: Number(bookingGuests)
    });
  };

  return (
    <Modal
      title={`Book Table at ${selectedRestaurant?.name || 'Fork & Seat'}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Restaurant Location</label>
          <input
            type="text"
            value={selectedRestaurant?.location || 'New York'}
            disabled
            className="form-control disabled"
          />
        </div>
        <div className="form-group">
          <label>Meal Type</label>
          <select
            value={bookingMeal}
            onChange={(e) => setBookingMeal(e.target.value)}
            className="form-control"
          >
            <option value="Dinner">Dinner</option>
            <option value="Lunch">Lunch</option>
            <option value="Breakfast">Breakfast</option>
          </select>
        </div>
        <div className="form-group">
          <label>Reservation Date</label>
          <input
            type="date"
            min={today}
            value={bookingDate}
            onChange={(e) => setBookingDate(e.target.value)}
            className="form-control"
            required
          />
        </div>
        <div className="form-group">
          <label>Time Slot</label>
          <select
            value={bookingTime}
            onChange={(e) => setBookingTime(e.target.value)}
            className="form-control"
          >
            <option value="12:30 PM">12:30 PM</option>
            <option value="1:30 PM">1:30 PM</option>
            <option value="7:00 PM">7:00 PM</option>
            <option value="7:30 PM">7:30 PM</option>
            <option value="8:30 PM">8:30 PM</option>
          </select>
        </div>
        <div className="form-group">
          <label>Number of Guests</label>
          <select
            value={bookingGuests}
            onChange={(e) => setBookingGuests(e.target.value)}
            className="form-control"
          >
            <option value="2">2 Guests</option>
            <option value="4">4 Guests</option>
            <option value="6">6 Guests</option>
            <option value="8">8 Guests</option>
          </select>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Confirm Booking
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default BookingModal;
