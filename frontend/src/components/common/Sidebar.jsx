import React from 'react';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({
  activeMenu,
  onMenuClick,
  currentUser,
  restaurantsCount = 0,
  reservationsCount = 0,
  favoritesCount = 0,
  isMobileOpen,
  onCloseMobile
}) => {
  const navigate = useNavigate();

  return (
    <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="logo">
          <img src="/logo.png" alt="Fork & Seat Logo" id="logo" />
          <div className="logo-text">
            <h2>Fork & Seat</h2>
            <p>Table Reservation System</p>
          </div>
        </div>
        <button className="mobile-close-btn" onClick={onCloseMobile}>
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div className="user-mini-card">
        <div className="avatar-circle">
          {currentUser?.username ? currentUser.username.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="user-mini-info">
          <h4>{currentUser?.name || currentUser?.username || 'Customer User'}</h4>
          <span className="role-tag">{currentUser?.role === 'admin' ? '👑 Admin' : '👤 Customer'}</span>
        </div>
      </div>

      <ul className="menu">
        <li
          className={activeMenu === 'dashboard' ? 'active' : ''}
          id="dashboardMenu"
          onClick={() => onMenuClick('dashboard')}
        >
          <i className="fa-solid fa-house"></i>
          <span>Overview</span>
        </li>

        <li
          className={activeMenu === 'restaurants' ? 'active' : ''}
          id="restaurantsMenu"
          onClick={() => onMenuClick('restaurants')}
        >
          <i className="fa-solid fa-utensils"></i>
          <span>Restaurants</span>
          <span className="nav-badge">{restaurantsCount}</span>
        </li>

        <li
          className={activeMenu === 'reservation' ? 'active' : ''}
          id="reservationMenu"
          onClick={() => onMenuClick('reservation')}
        >
          <i className="fa-solid fa-calendar-check"></i>
          <span>My Reservations</span>
          {reservationsCount > 0 && <span className="nav-badge gold">{reservationsCount}</span>}
        </li>

        <li
          className={activeMenu === 'favorites' ? 'active' : ''}
          id="favoritesMenu"
          onClick={() => onMenuClick('favorites')}
        >
          <i className="fa-solid fa-heart"></i>
          <span>Favorites</span>
          {favoritesCount > 0 && <span className="nav-badge gold">{favoritesCount}</span>}
        </li>

        <li
          className={activeMenu === 'profile' ? 'active' : ''}
          id="profileMenu"
          onClick={() => onMenuClick('profile')}
        >
          <i className="fa-solid fa-user"></i>
          <span>Profile</span>
        </li>

        {currentUser?.role === 'admin' && (
          <li
            className="admin-link-item"
            onClick={() => navigate('/admin')}
          >
            <i className="fa-solid fa-crown"></i>
            <span>Admin Portal</span>
          </li>
        )}

        <li
          className="logout-item"
          id="logoutMenu"
          onClick={() => onMenuClick('logout')}
        >
          <i className="fa-solid fa-right-from-bracket"></i>
          <span>Logout</span>
        </li>
      </ul>
    </aside>
  );
};

export default Sidebar;
