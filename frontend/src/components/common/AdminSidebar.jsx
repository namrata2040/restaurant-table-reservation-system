import React from 'react';

const AdminSidebar = ({ activeTab, onTabClick, currentUser, onLogout, isMobileOpen, onCloseMobile }) => {
  return (
    <aside className={`admin-sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="logo">
          <img src="/logo.png" alt="Fork & Seat Logo" />
          <div className="logo-text">
            <h2>Fork & Seat</h2>
            <p>Admin Control Portal</p>
          </div>
        </div>
        <button className="mobile-close-btn" onClick={onCloseMobile}>
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div className="admin-user-card">
        <div className="admin-avatar">
          <i className="fa-solid fa-crown"></i>
        </div>
        <div className="admin-info">
          <h4>{currentUser?.name || currentUser?.username || 'Administrator'}</h4>
          <span className="admin-badge">System Admin</span>
        </div>
      </div>

      <ul className="admin-menu">
        <li
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => onTabClick('overview')}
        >
          <i className="fa-solid fa-chart-line"></i>
          <span>Dashboard Overview</span>
        </li>
        <li
          className={activeTab === 'reservations' ? 'active' : ''}
          onClick={() => onTabClick('reservations')}
        >
          <i className="fa-solid fa-calendar-check"></i>
          <span>Reservation Control</span>
        </li>
        <li
          className={activeTab === 'restaurants' ? 'active' : ''}
          onClick={() => onTabClick('restaurants')}
        >
          <i className="fa-solid fa-store"></i>
          <span>Restaurant Inventory</span>
        </li>
        <li
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => onTabClick('users')}
        >
          <i className="fa-solid fa-users-gear"></i>
          <span>User Role Access</span>
        </li>
        <li className="logout-btn-item" onClick={onLogout}>
          <i className="fa-solid fa-right-from-bracket"></i>
          <span>Logout Admin</span>
        </li>
      </ul>
    </aside>
  );
};

export default AdminSidebar;
