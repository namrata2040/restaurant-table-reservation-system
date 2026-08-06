import React, { useState } from 'react';

const ProfileCard = ({ currentUser, reservationsCount = 0, favoritesCount = 0, onSaveProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profilePassword, setProfilePassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSaveProfile({
      name: profileName,
      phone: profilePhone,
      password: profilePassword || undefined
    });
    setIsEditing(false);
    setProfilePassword('');
  };

  return (
    <section className="profile-wrapper-card">
      <div className="profile-header-banner">
        <div className="profile-avatar-large">
          {currentUser?.username ? currentUser.username.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="profile-header-info">
          <h2>{currentUser?.name || currentUser?.username || 'User Profile'}</h2>
          <span className="profile-role-badge">
            {currentUser?.role === 'admin' ? '👑 Admin Account' : '👤 Customer Account'}
          </span>
        </div>
      </div>

      {!isEditing ? (
        <div className="profile-details-grid">
          <div className="profile-detail-item">
            <label>Username</label>
            <p>{currentUser?.username || 'namrata2040'}</p>
          </div>
          <div className="profile-detail-item">
            <label>Full Name</label>
            <p>{currentUser?.name || 'Namrata'}</p>
          </div>
          <div className="profile-detail-item">
            <label>Email Address</label>
            <p>{currentUser?.email || 'namrata@example.com'}</p>
          </div>
          <div className="profile-detail-item">
            <label>Phone Number</label>
            <p>{currentUser?.phone || '9876543210'}</p>
          </div>
          <div className="profile-detail-item">
            <label>Total Bookings</label>
            <p>{reservationsCount} Table Reservations</p>
          </div>
          <div className="profile-detail-item">
            <label>Saved Favorites</label>
            <p>{favoritesCount} Venues</p>
          </div>

          <div className="profile-actions-bar">
            <button
              type="button"
              className="btn-primary"
              onClick={() => setIsEditing(true)}
            >
              <i className="fa-solid fa-pen-to-square"></i> Edit Profile Details
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="profile-edit-form">
          <div className="form-group">
            <label>Username (Read-Only)</label>
            <input
              type="text"
              value={currentUser?.username || ''}
              disabled
              className="form-control disabled"
            />
          </div>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="form-control"
              required
            />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="text"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="form-control"
              required
            />
          </div>
          <div className="form-group">
            <label>New Password (Optional)</label>
            <input
              type="password"
              placeholder="Leave blank to keep unchanged"
              value={profilePassword}
              onChange={(e) => setProfilePassword(e.target.value)}
              className="form-control"
            />
          </div>
          <div className="form-buttons-flex">
            <button type="submit" className="btn-primary">
              <i className="fa-solid fa-floppy-disk"></i> Save Changes
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
};

export default ProfileCard;
