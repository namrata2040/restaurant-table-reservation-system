import React from 'react';

const QuickActions = ({ onOpenBookingModal, onNavigateMenu, favoritesCount = 0 }) => {
  return (
    <section className="quick-actions">
      <h2>Quick Actions</h2>
      <div className="action-container">
        <div className="action-card" onClick={() => onOpenBookingModal()}>
          <div className="action-icon-circle">
            <i className="fa-solid fa-utensils"></i>
          </div>
          <h3>Book a Table</h3>
          <p>Reserve a table for your date & party size.</p>
          <button type="button" className="btn-secondary">Book Now</button>
        </div>

        <div className="action-card" onClick={() => onNavigateMenu('restaurants')}>
          <div className="action-icon-circle">
            <i className="fa-solid fa-magnifying-glass"></i>
          </div>
          <h3>Browse Restaurants</h3>
          <p>Explore top cuisines & ratings.</p>
          <button type="button" className="btn-secondary">Explore</button>
        </div>

        <div className="action-card" onClick={() => onNavigateMenu('reservation')}>
          <div className="action-icon-circle">
            <i className="fa-solid fa-calendar-check"></i>
          </div>
          <h3>My Reservations</h3>
          <p>Track active bookings & cancel options.</p>
          <button type="button" className="btn-secondary">View List</button>
        </div>

        <div className="action-card" onClick={() => onNavigateMenu('favorites')}>
          <div className="action-icon-circle">
            <i className="fa-solid fa-heart"></i>
          </div>
          <h3>Saved Favorites</h3>
          <p>Access your favorite saved spots.</p>
          <button type="button" className="btn-secondary">Favorites ({favoritesCount})</button>
        </div>
      </div>
    </section>
  );
};

export default QuickActions;
