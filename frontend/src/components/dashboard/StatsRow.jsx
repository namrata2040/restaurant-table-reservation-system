import React from 'react';

const StatsRow = ({ reservationsCount = 0, confirmedCount = 0, favoritesCount = 0, restaurantsCount = 0 }) => {
  return (
    <section className="stats-row">
      <div className="stat-card">
        <div className="stat-icon burgundy">
          <i className="fa-solid fa-calendar-days"></i>
        </div>
        <div>
          <h3>{reservationsCount}</h3>
          <p>Total Reservations</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon gold">
          <i className="fa-solid fa-circle-check"></i>
        </div>
        <div>
          <h3>{confirmedCount}</h3>
          <p>Confirmed Bookings</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon red">
          <i className="fa-solid fa-heart"></i>
        </div>
        <div>
          <h3>{favoritesCount}</h3>
          <p>Saved Favorites</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon green">
          <i className="fa-solid fa-store"></i>
        </div>
        <div>
          <h3>{restaurantsCount}</h3>
          <p>Available Venues</p>
        </div>
      </div>
    </section>
  );
};

export default StatsRow;
