import React from 'react';

const Header = ({ title, subtitle, currentUser, onOpenMobileMenu, onNavigateProfile }) => {
  return (
    <header className="header">
      <div className="header-left">
        {onOpenMobileMenu && (
          <button
            className="mobile-hamburger"
            type="button"
            onClick={onOpenMobileMenu}
          >
            <i className="fa-solid fa-bars"></i>
          </button>
        )}
        <div>
          <h1 id="welcomeTitle">{title}</h1>
          {subtitle && <p id="welcomeText">{subtitle}</p>}
        </div>
      </div>

      <div className="header-right">
        <button
          id="notificationBtn"
          type="button"
          className="icon-btn"
          title="Notifications"
          onClick={() => alert('No new notifications')}
        >
          <i className="fa-regular fa-bell"></i>
          <span className="dot-indicator"></span>
        </button>

        {currentUser && (
          <button
            id="profileBtn"
            type="button"
            className="user-pill-btn"
            onClick={onNavigateProfile}
          >
            <i className="fa-solid fa-user-circle"></i>
            <span>{currentUser.username || currentUser.name || 'User'}</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
