import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/dashboard.css';

const DashboardPage = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [reservations, setReservations] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [favorites, setFavorites] = useState([]);
  
  // Profile edit state
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Booking Modal state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('7:30 PM');
  const [bookingMeal, setBookingMeal] = useState('Dinner');
  const [bookingGuests, setBookingGuests] = useState(2);

  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    let userObj = null;
    if (userStr) {
      try {
        userObj = JSON.parse(userStr);
        setCurrentUser(userObj);
        setProfileName(userObj.name || '');
        setProfilePhone(userObj.phone || '');
        setFavorites(userObj.favorites || []);
      } catch (e) {
        console.error(e);
      }
    } else {
      // Default demo user fallback
      userObj = {
        id: 'user_demo_1',
        username: 'namrata2040',
        name: 'Namrata',
        email: 'namrata@example.com',
        phone: '9876543210',
        favorites: []
      };
      setCurrentUser(userObj);
      setProfileName(userObj.name);
      setProfilePhone(userObj.phone);
    }

    // Fetch Restaurants
    fetch('/restaurants')
      .then(res => res.json())
      .then(data => setRestaurants(data))
      .catch(err => console.error('Error loading restaurants:', err));

    // Fetch User Reservations
    const uId = userObj ? userObj.id : 'user_demo_1';
    fetch(`/reservations/user/${uId}`)
      .then(res => res.json())
      .then(data => setReservations(data))
      .catch(err => console.error('Error loading reservations:', err));
  }, []);

  const handleMenuClick = (menuKey) => {
    setActiveMenu(menuKey);
    if (menuKey === 'logout') {
      localStorage.removeItem('currentUser');
      alert('Logged out successfully');
      navigate('/login');
    }
  };

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;

    try {
      const res = await fetch(`/reservations/${reservationId}/cancel`, { method: 'PUT' });
      if (res.ok) {
        alert('Reservation cancelled');
        setReservations(prev =>
          prev.map(r => (r._id === reservationId ? { ...r, status: 'Cancelled' } : r))
        );
      } else {
        alert('Could not cancel reservation');
      }
    } catch (err) {
      console.error(err);
      alert('Error cancelling reservation');
    }
  };

  const handleOpenBookingModal = (restaurant) => {
    setSelectedRestaurant(restaurant || { name: 'Royal Spice', location: 'New York' });
    setBookingDate(today);
    setShowBookingModal(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingDate || !bookingGuests) {
      alert('Please fill all booking details.');
      return;
    }

    const payload = {
      userId: currentUser ? currentUser.id : 'user_demo_1',
      userUsername: currentUser ? currentUser.username : 'namrata2040',
      restaurantName: selectedRestaurant ? selectedRestaurant.name : 'Fork & Seat Restaurant',
      location: selectedRestaurant ? selectedRestaurant.location : 'New York',
      meal: bookingMeal,
      date: bookingDate,
      time: bookingTime,
      guests: Number(bookingGuests),
      tableNo: `Table No. 0${Math.floor(Math.random() * 9) + 1}`,
    };

    try {
      const response = await fetch('/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Reservation confirmed for ${payload.restaurantName} on ${payload.date} at ${payload.time}!`);
        setShowBookingModal(false);
        setReservations(prev => [data.reservation, ...prev]);
        setActiveMenu('reservation');
      } else {
        alert('Failed to create reservation');
      }
    } catch (err) {
      console.error(err);
      alert('Error creating reservation');
    }
  };

  const toggleFavorite = (restId) => {
    let updatedFavs = [];
    if (favorites.includes(restId)) {
      updatedFavs = favorites.filter(id => id !== restId);
    } else {
      updatedFavs = [...favorites, restId];
    }
    setFavorites(updatedFavs);

    if (currentUser) {
      const updatedUser = { ...currentUser, favorites: updatedFavs };
      setCurrentUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const res = await fetch(`/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
          password: profilePassword || undefined
        })
      });

      if (res.ok) {
        const data = await res.json();
        alert('Profile updated successfully!');
        setCurrentUser(data.user);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        setIsEditingProfile(false);
      } else {
        alert('Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    }
  };

  // Search filtering
  const filteredRestaurants = restaurants.filter(r => {
    const q = searchTerm.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.cuisine.toLowerCase().includes(q) ||
      r.location.toLowerCase().includes(q)
    );
  });

  const displayRestaurants = activeMenu === 'favorites'
    ? filteredRestaurants.filter(r => favorites.includes(r._id))
    : filteredRestaurants;

  const activeReservation = reservations.find(r => r.status === 'Confirmed') || reservations[0];

  return (
    <div className="dashboard-page-body">
      <div className="container">
        <aside className="sidebar">
          <div className="logo">
            <img src="/logo.png" alt="Fork & Seat Logo" id="logo" />
            <div className="logo-text">
              <h2>Fork & Seat</h2>
              <p>Reserve Your Table</p>
            </div>
          </div>

          <ul className="menu">
            <li
              className={activeMenu === 'dashboard' ? 'active' : ''}
              id="dashboardMenu"
              onClick={() => handleMenuClick('dashboard')}
            >
              <i className="fa-solid fa-house"></i>
              <span>Dashboard</span>
            </li>
            <li
              className={activeMenu === 'restaurants' ? 'active' : ''}
              id="restaurantsMenu"
              onClick={() => handleMenuClick('restaurants')}
            >
              <i className="fa-solid fa-utensils"></i>
              <span>Restaurants</span>
            </li>
            <li
              className={activeMenu === 'reservation' ? 'active' : ''}
              id="reservationMenu"
              onClick={() => handleMenuClick('reservation')}
            >
              <i className="fa-solid fa-calendar-check"></i>
              <span>My Reservations</span>
            </li>
            <li
              className={activeMenu === 'favorites' ? 'active' : ''}
              id="favoritesMenu"
              onClick={() => handleMenuClick('favorites')}
            >
              <i className="fa-solid fa-heart"></i>
              <span>Favorites ({favorites.length})</span>
            </li>
            <li
              className={activeMenu === 'profile' ? 'active' : ''}
              id="profileMenu"
              onClick={() => handleMenuClick('profile')}
            >
              <i className="fa-solid fa-user"></i>
              <span>Profile</span>
            </li>
            {currentUser?.role === 'admin' && (
              <li
                style={{ background: 'rgba(246, 185, 59, 0.2)', color: '#f6b93b', fontWeight: 'bold' }}
                onClick={() => navigate('/admin')}
              >
                <i className="fa-solid fa-crown"></i>
                <span>Admin Portal</span>
              </li>
            )}
            <li
              className={activeMenu === 'logout' ? 'active' : ''}
              id="logoutMenu"
              onClick={() => handleMenuClick('logout')}
            >
              <i className="fa-solid fa-right-from-bracket"></i>
              <span>Logout</span>
            </li>
          </ul>
        </aside>

        <main className="main-content">
          <header className="header">
            <div>
              <h1 id="welcomeTitle">
                Welcome Back, {currentUser ? currentUser.username || currentUser.name : 'User'}!
              </h1>
              <p id="welcomeText">
                Discover amazing restaurants and manage your table reservations.
              </p>
            </div>

            <div className="header-right">
              <button id="notificationBtn" type="button" onClick={() => alert('No new notifications')}>
                <i className="fa-regular fa-bell"></i>
              </button>
              <button
                id="profileBtn"
                type="button"
                onClick={() => handleMenuClick('profile')}
              >
                <i className="fa-solid fa-user-circle"></i>
                <span style={{ marginLeft: '8px' }}>
                  {currentUser ? currentUser.username || currentUser.name : 'Guest'}
                </span>
              </button>
            </div>
          </header>

          {/* Profile View Tab */}
          {activeMenu === 'profile' && (
            <section className="profile-section" style={{ background: 'white', padding: '30px', borderRadius: '15px', marginBottom: '30px' }}>
              <h2>User Profile Settings</h2>
              {!isEditingProfile ? (
                <div style={{ marginTop: '20px', fontSize: '16px', lineHeight: '2' }}>
                  <p><strong>Username:</strong> {currentUser?.username || 'namrata2040'}</p>
                  <p><strong>Full Name:</strong> {currentUser?.name || 'Namrata'}</p>
                  <p><strong>Email Address:</strong> {currentUser?.email || 'namrata@example.com'}</p>
                  <p><strong>Phone Number:</strong> {currentUser?.phone || '9876543210'}</p>
                  <p><strong>Total Reservations:</strong> {reservations.length}</p>
                  <button
                    type="button"
                    style={{ marginTop: '20px', padding: '10px 25px', background: '#5b1220', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer' }}
                    onClick={() => setIsEditingProfile(true)}
                  >
                    Edit Profile Details
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveProfile} style={{ marginTop: '20px', maxWidth: '400px' }}>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Username (Read-Only)</label>
                    <input type="text" value={currentUser?.username || ''} disabled style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', background: '#eee' }} />
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Full Name</label>
                    <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} required />
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Phone Number</label>
                    <input type="text" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} required />
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>New Password (Optional)</label>
                    <input type="password" placeholder="Leave blank to keep unchanged" value={profilePassword} onChange={(e) => setProfilePassword(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="submit" style={{ padding: '10px 20px', background: '#5b1220', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer' }}>Save Changes</button>
                    <button type="button" onClick={() => setIsEditingProfile(false)} style={{ padding: '10px 20px', background: '#888', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer' }}>Cancel</button>
                  </div>
                </form>
              )}
            </section>
          )}

          {/* Search Section */}
          <section className="search-section">
            <h2>Find Your Favorite Restaurant</h2>
            <form id="searchForm" onSubmit={(e) => e.preventDefault()}>
              <div className="search-box">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input
                  type="text"
                  id="searchInput"
                  placeholder="Search by restaurant, cuisine or location"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="button" id="searchBtn">
                  Search
                </button>
              </div>
            </form>
          </section>

          {/* Quick Actions */}
          <section className="quick-actions">
            <h2>Quick Actions</h2>
            <div className="action-container">
              <div className="action-card" id="bookTableCard">
                <i className="fa-solid fa-utensils"></i>
                <h3>Book Table</h3>
                <p>Reserve your favourite restaurant.</p>
                <button type="button" id="bookTableBtn" onClick={() => handleOpenBookingModal()}>
                  Book Now
                </button>
              </div>

              <div className="action-card" id="reservationCard">
                <i className="fa-solid fa-calendar-check"></i>
                <h3>My Reservations</h3>
                <p>View all your reservations ({reservations.length}).</p>
                <button type="button" id="reservationBtn" onClick={() => handleMenuClick('reservation')}>
                  View
                </button>
              </div>

              <div className="action-card" id="favoriteCard">
                <i className="fa-solid fa-heart"></i>
                <h3>Favorites</h3>
                <p>Your saved restaurants ({favorites.length}).</p>
                <button type="button" id="favoriteBtn" onClick={() => handleMenuClick('favorites')}>
                  Open
                </button>
              </div>

              <div className="action-card" id="profileCard">
                <i className="fa-solid fa-user"></i>
                <h3>My Profile</h3>
                <p>Manage your account.</p>
                <button type="button" id="profileOpenBtn" onClick={() => handleMenuClick('profile')}>
                  Profile
                </button>
              </div>
            </div>
          </section>

          {/* Upcoming Reservation View */}
          {activeMenu !== 'profile' && (
            <section className="reservation-section">
              <h2>Your Upcoming Reservation</h2>
              {activeReservation ? (
                <div className="reservation-box" id="reservationBox">
                  <img src="/royalSpice.png" className="reservation-img" alt="Restaurant" />
                  <div className="reservation-details">
                    <span className="status" style={{ background: activeReservation.status === 'Cancelled' ? '#8b0000' : '#d4af37', color: activeReservation.status === 'Cancelled' ? 'white' : '#5b1220' }}>
                      {activeReservation.status}
                    </span>
                    <h3 id="restaurantName">{activeReservation.restaurantName}</h3>
                    <p><i className="fa-solid fa-location-dot"></i> {activeReservation.location}</p>
                    <p><i className="fa-solid fa-calendar"></i> {activeReservation.date}</p>
                    <p><i className="fa-solid fa-clock"></i> {activeReservation.time}</p>
                    <p><i className="fa-solid fa-users"></i> {activeReservation.guests} Guests</p>
                    <p><i className="fa-solid fa-chair"></i> {activeReservation.tableNo}</p>

                    <div className="reservation-buttons">
                      <button
                        type="button"
                        id="viewReservation"
                        onClick={() => alert(`Reservation Details:\nRestaurant: ${activeReservation.restaurantName}\nDate: ${activeReservation.date}\nTime: ${activeReservation.time}\nTable: ${activeReservation.tableNo}`)}
                      >
                        View Details
                      </button>
                      {activeReservation.status !== 'Cancelled' && (
                        <button
                          type="button"
                          id="cancelReservation"
                          onClick={() => handleCancelReservation(activeReservation._id)}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p style={{ padding: '20px', background: 'white', borderRadius: '12px' }}>No active reservations found. Click "Book Table" to reserve a table!</p>
              )}
            </section>
          )}

          {/* All Reservations List tab */}
          {activeMenu === 'reservation' && (
            <section className="all-reservations" style={{ background: 'white', padding: '25px', borderRadius: '15px', marginBottom: '40px' }}>
              <h2>All Reservations History</h2>
              <div style={{ marginTop: '20px' }}>
                {reservations.map((resItem) => (
                  <div key={resItem._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', padding: '15px 0' }}>
                    <div>
                      <h4 style={{ color: '#5b1220', margin: '0 0 5px 0' }}>{resItem.restaurantName} ({resItem.location})</h4>
                      <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
                        Date: {resItem.date} | Time: {resItem.time} | Guests: {resItem.guests} | Table: {resItem.tableNo}
                      </p>
                    </div>
                    <div>
                      <span className="status" style={{ marginRight: '15px', background: resItem.status === 'Cancelled' ? '#8b0000' : '#d4af37', color: resItem.status === 'Cancelled' ? 'white' : '#5b1220' }}>
                        {resItem.status}
                      </span>
                      {resItem.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleCancelReservation(resItem._id)}
                          style={{ padding: '6px 15px', background: '#8b0000', color: 'white', border: 'none', borderRadius: '15px', cursor: 'pointer' }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recommended Restaurants Section */}
          <section className="restaurants-section">
            <h2>{activeMenu === 'favorites' ? 'Your Favorite Restaurants' : 'Recommended Restaurants'}</h2>
            <div className="restaurant-grid">
              {displayRestaurants.length > 0 ? (
                displayRestaurants.map(restaurant => (
                  <div className="restaurant-card" key={restaurant._id}>
                    <div style={{ position: 'relative' }}>
                      <img src={restaurant.image} className="restaurant-img" alt={restaurant.name} />
                      <button
                        type="button"
                        onClick={() => toggleFavorite(restaurant._id)}
                        style={{ position: 'absolute', top: '10px', right: '10px', background: 'white', border: 'none', borderRadius: '50%', width: '35px', height: '35px', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}
                      >
                        <i className="fa-solid fa-heart" style={{ color: favorites.includes(restaurant._id) ? '#8b0000' : '#ccc' }}></i>
                      </button>
                    </div>
                    <div className="restaurant-info">
                      <h3>{restaurant.name}</h3>
                      <p className="cuisine">{restaurant.cuisine}</p>
                      <p><i className="fa-solid fa-location-dot"></i> {restaurant.location}</p>
                      <p><i className="fa-solid fa-star"></i> {restaurant.rating} Rating</p>
                      <button
                        type="button"
                        onClick={() => handleOpenBookingModal(restaurant)}
                      >
                        Reserve Now
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ gridColumn: 'span 3', padding: '20px', background: 'white', borderRadius: '12px' }}>
                  {activeMenu === 'favorites' ? 'No favorite restaurants saved yet.' : 'No restaurants matching your search.'}
                </p>
              )}
            </div>
          </section>

          {/* Explore by Cuisine */}
          <section className="cuisine-section">
            <h2>Explore by Cuisine</h2>
            <div className="cuisine-container">
              <div className="cuisine-card" style={{ cursor: 'pointer' }} onClick={() => setSearchTerm('Italian')}>
                <i className="fa-solid fa-pizza-slice"></i>
                <h4>Italian</h4>
              </div>
              <div className="cuisine-card" style={{ cursor: 'pointer' }} onClick={() => setSearchTerm('Chinese')}>
                <i className="fa-solid fa-bowl-rice"></i>
                <h4>Chinese</h4>
              </div>
              <div className="cuisine-card" style={{ cursor: 'pointer' }} onClick={() => setSearchTerm('Fast Food')}>
                <i className="fa-solid fa-burger"></i>
                <h4>Fast Food</h4>
              </div>
              <div className="cuisine-card" style={{ cursor: 'pointer' }} onClick={() => setSearchTerm('Sea Food')}>
                <i className="fa-solid fa-fish"></i>
                <h4>Sea Food</h4>
              </div>
              <div className="cuisine-card" style={{ cursor: 'pointer' }} onClick={() => setSearchTerm('Cafe')}>
                <i className="fa-solid fa-mug-hot"></i>
                <h4>Cafe</h4>
              </div>
            </div>
          </section>

          <footer>
            <p>© 2026 Fork & Seat. All Rights Reserved.</p>
          </footer>
        </main>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', width: '450px', maxWidth: '90%' }}>
            <h2 style={{ color: '#5b1220', marginBottom: '15px' }}>
              Book Table at {selectedRestaurant?.name || 'Fork & Seat'}
            </h2>
            <form onSubmit={handleConfirmBooking}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Location</label>
                <input type="text" value={selectedRestaurant?.location || 'New York'} disabled style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', background: '#eee' }} />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Meal Type</label>
                <select value={bookingMeal} onChange={(e) => setBookingMeal(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}>
                  <option value="Dinner">Dinner</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Breakfast">Breakfast</option>
                </select>
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Reservation Date</label>
                <input type="date" min={today} value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} required />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Time Slot</label>
                <select value={bookingTime} onChange={(e) => setBookingTime(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}>
                  <option value="12:30 PM">12:30 PM</option>
                  <option value="1:30 PM">1:30 PM</option>
                  <option value="7:00 PM">7:00 PM</option>
                  <option value="7:30 PM">7:30 PM</option>
                  <option value="8:30 PM">8:30 PM</option>
                </select>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Number of Guests</label>
                <select value={bookingGuests} onChange={(e) => setBookingGuests(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}>
                  <option value="2">2 Guests</option>
                  <option value="4">4 Guests</option>
                  <option value="6">6 Guests</option>
                  <option value="8">8 Guests</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowBookingModal(false)} style={{ padding: '10px 20px', borderRadius: '25px', border: 'none', background: '#ccc', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ padding: '10px 25px', borderRadius: '25px', border: 'none', background: '#5b1220', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
