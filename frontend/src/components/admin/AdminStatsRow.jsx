import React from 'react';

const AdminStatsRow = ({ totalReservations = 0, totalGuests = 0, totalRevenue = 0, activeRestaurants = 0 }) => {
  return (
    <div className="admin-stats-grid">
      <div className="stat-card">
        <div className="stat-icon burgundy">
          <i className="fa-solid fa-calendar-check"></i>
        </div>
        <div>
          <h3>{totalReservations}</h3>
          <p>Total Bookings</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon gold">
          <i className="fa-solid fa-users"></i>
        </div>
        <div>
          <h3>{totalGuests}</h3>
          <p>Total Guests Served</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon green">
          <i className="fa-solid fa-dollar-sign"></i>
        </div>
        <div>
          <h3>${totalRevenue.toLocaleString()}</h3>
          <p>Est. Booking Revenue</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon blue">
          <i className="fa-solid fa-store"></i>
        </div>
        <div>
          <h3>{activeRestaurants}</h3>
          <p>Active Restaurants</p>
        </div>
      </div>
    </div>
  );
};

export default AdminStatsRow;
