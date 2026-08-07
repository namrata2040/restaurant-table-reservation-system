import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';

const BookingModal = ({ selectedRestaurant, restaurants = [], onClose, onConfirm }) => {
  const today = new Date().toISOString().split('T')[0];

  // Derive unique locations from available restaurants
  const availableLocations = Array.from(
    new Set(restaurants.map((r) => (r.location || '').trim()).filter(Boolean))
  );

  const initialLocation = selectedRestaurant?.location || availableLocations[0] || 'New York';
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);

  // Restaurants filtered by the selected location
  const matchingRestaurants = restaurants.filter(
    (r) => (r.location || '').toLowerCase() === selectedLocation.toLowerCase()
  );

  const initialRestName = selectedRestaurant?.name || matchingRestaurants[0]?.name || restaurants[0]?.name || 'Royal Spice';
  const [selectedRestName, setSelectedRestName] = useState(initialRestName);

  const [bookingDate, setBookingDate] = useState(today);
  const [bookingTime, setBookingTime] = useState('7:30 PM');
  const [bookingMeal, setBookingMeal] = useState('Dinner');
  const [bookingGuests, setBookingGuests] = useState(2);

  // When location changes, automatically select the first restaurant in that new location
  const handleLocationChange = (newLocation) => {
    setSelectedLocation(newLocation);
    const newMatches = restaurants.filter(
      (r) => (r.location || '').toLowerCase() === newLocation.toLowerCase()
    );
    if (newMatches.length > 0) {
      setSelectedRestName(newMatches[0].name);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      restaurantName: selectedRestName,
      location: selectedLocation,
      meal: bookingMeal,
      date: bookingDate,
      time: bookingTime,
      guests: Number(bookingGuests)
    });
  };

  return (
    <Modal
      title={`Book Table at ${selectedRestName}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Select Location</label>
          <select
            value={selectedLocation}
            onChange={(e) => handleLocationChange(e.target.value)}
            className="form-control"
          >
            {availableLocations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Select Restaurant</label>
          <select
            value={selectedRestName}
            onChange={(e) => setSelectedRestName(e.target.value)}
            className="form-control"
          >
            {(matchingRestaurants.length > 0 ? matchingRestaurants : restaurants).map((r) => (
              <option key={r._id || r.name} value={r.name}>{r.name} ({r.cuisine})</option>
            ))}
          </select>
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
