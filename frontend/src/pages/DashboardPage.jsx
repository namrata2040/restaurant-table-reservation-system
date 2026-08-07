import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import StatsRow from '../components/dashboard/StatsRow';
import SpotlightReservation from '../components/dashboard/SpotlightReservation';
import QuickActions from '../components/dashboard/QuickActions';
import CuisineSection from '../components/dashboard/CuisineSection';
import ReceiptModal from '../components/dashboard/ReceiptModal';
import RestaurantGrid from '../components/restaurants/RestaurantGrid';
import BookingModal from '../components/restaurants/BookingModal';
import ReservationList from '../components/reservations/ReservationList';
import ProfileCard from '../components/profile/ProfileCard';
import {
  fetchRestaurants,
  fetchUserReservations,
  createReservationApi,
  cancelReservationApi,
  updateUserProfileApi
} from '../services/api';
import '../styles/dashboard.css';

const DashboardPage = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [reservations, setReservations] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Modals state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    let userObj = null;
    if (userStr) {
      try {
        userObj = JSON.parse(userStr);
        setCurrentUser(userObj);
        setFavorites(userObj.favorites || []);
      } catch (e) {
        console.error(e);
      }
    } else {
      navigate('/login');
      return;
    }

    if (userObj && userObj.id) {
      // Load Restaurants
      fetchRestaurants()
        .then((data) => setRestaurants(data))
        .catch((err) => console.error('Error loading restaurants:', err));

      // Load Reservations
      fetchUserReservations(userObj.id)
        .then((data) => setReservations(Array.isArray(data) ? data : []))
        .catch((err) => console.error('Error loading reservations:', err));
    }
  }, [navigate]);

  const handleMenuClick = (menuKey) => {
    setActiveMenu(menuKey);
    setIsMobileMenuOpen(false);
    if (menuKey === 'logout') {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
      alert('Logged out successfully');
      navigate('/login');
    }
  };

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await cancelReservationApi(reservationId);
      alert('Reservation cancelled successfully');
      setReservations((prev) =>
        prev.map((r) => (r._id === reservationId ? { ...r, status: 'Cancelled' } : r))
      );
    } catch (err) {
      console.error(err);
      alert('Error cancelling reservation');
    }
  };

  const handleOpenBookingModal = (restaurant) => {
    setSelectedRestaurant(restaurant || null);
    setShowBookingModal(true);
  };

  const handleConfirmBooking = async (bookingDetails) => {
    if (!currentUser) {
      alert('Please log in to make a reservation.');
      navigate('/login');
      return;
    }

    const payload = {
      userId: currentUser.id,
      userUsername: currentUser.username,
      userEmail: currentUser.email || '',
      restaurantName: bookingDetails.restaurantName || (selectedRestaurant ? selectedRestaurant.name : 'Fork & Seat Restaurant'),
      location: bookingDetails.location || (selectedRestaurant ? selectedRestaurant.location : 'New York'),
      meal: bookingDetails.meal,
      date: bookingDetails.date,
      time: bookingDetails.time,
      guests: bookingDetails.guests,
      tableNo: `Table No. 0${Math.floor(Math.random() * 9) + 1}`,
    };

    try {
      const data = await createReservationApi(payload);
      alert(`Reservation confirmed for ${payload.restaurantName} (${payload.location}) on ${payload.date} at ${payload.time}!`);
      setShowBookingModal(false);
      setReservations((prev) => [data.reservation, ...prev]);
      setActiveMenu('reservation');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error creating reservation');
    }
  };

  const toggleFavorite = (restId) => {
    let updatedFavs = [];
    if (favorites.includes(restId)) {
      updatedFavs = favorites.filter((id) => id !== restId);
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

  const handleSaveProfile = async (profileData) => {
    if (!currentUser) return;
    try {
      const data = await updateUserProfileApi(currentUser.id, profileData);
      alert('Profile updated successfully!');
      setCurrentUser(data.user);
      localStorage.setItem('currentUser', JSON.stringify(data.user));
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    }
  };

  // Filtered Restaurants based on Search Term & Cuisine
  const filteredRestaurants = restaurants.filter((r) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      r.name.toLowerCase().includes(q) ||
      r.cuisine.toLowerCase().includes(q) ||
      r.location.toLowerCase().includes(q);
    const matchesCuisine =
      selectedCuisine === 'All' || r.cuisine.toLowerCase().includes(selectedCuisine.toLowerCase());
    return matchesSearch && matchesCuisine;
  });

  // Cuisine pills derived from the full restaurant dataset so every pill matches real data
  const cuisineOptions = useMemo(() => {
    const list = ['All'];
    restaurants.forEach((r) => {
      const c = (r.cuisine || '').trim();
      if (c && c.toLowerCase() !== 'all' && !list.some((x) => x.toLowerCase() === c.toLowerCase())) {
        list.push(c);
      }
    });
    return list;
  }, [restaurants]);

  const favoriteRestaurants = restaurants.filter((r) => favorites.includes(r._id));
  const activeReservation = reservations.find((r) => r.status === 'Confirmed') || reservations[0];

  const getHeaderInfo = () => {
    switch (activeMenu) {
      case 'restaurants':
        return {
          title: 'Explore Restaurants',
          subtitle: 'Browse top dining spots, filter by cuisine, and reserve your table instantly.'
        };
      case 'reservation':
        return {
          title: 'My Reservations',
          subtitle: 'Manage active table bookings, view booking receipts, and track past dining history.'
        };
      case 'favorites':
        return {
          title: 'My Saved Favorites',
          subtitle: 'Quick access to your bookmarked favorite restaurants.'
        };
      case 'profile':
        return {
          title: 'Account & Security Settings',
          subtitle: 'View and update your personal user profile and security details.'
        };
      default:
        return {
          title: `Welcome Back, ${currentUser ? currentUser.username || currentUser.name : 'User'}!`,
          subtitle: 'Discover amazing restaurants and manage your table reservations effortlessly.'
        };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <div className="dashboard-page-body">
      {isMobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}

      <div className="container">
        <Sidebar
          activeMenu={activeMenu}
          onMenuClick={handleMenuClick}
          currentUser={currentUser}
          restaurantsCount={restaurants.length}
          reservationsCount={reservations.length}
          favoritesCount={favorites.length}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <main className="main-content">
          <Header
            title={headerInfo.title}
            subtitle={headerInfo.subtitle}
            currentUser={currentUser}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            onNavigateProfile={() => handleMenuClick('profile')}
          />

          {/* OVERVIEW TAB */}
          {activeMenu === 'dashboard' && (
            <div className="tab-view fade-in">
              <StatsRow
                reservationsCount={reservations.length}
                confirmedCount={reservations.filter((r) => r.status === 'Confirmed').length}
                favoritesCount={favorites.length}
                restaurantsCount={restaurants.length}
              />

              <SpotlightReservation
                reservation={activeReservation}
                onViewAll={() => setActiveMenu('reservation')}
                onOpenReceipt={(res) => setSelectedReceipt(res)}
                onCancelReservation={handleCancelReservation}
                onOpenBookingModal={handleOpenBookingModal}
                totalReservationsCount={reservations.length}
              />

              <QuickActions
                onOpenBookingModal={handleOpenBookingModal}
                onNavigateMenu={(menu) => setActiveMenu(menu)}
                favoritesCount={favorites.length}
              />

              <section className="restaurants-section">
                <div className="section-header-flex">
                  <h2>Recommended Dining Venues</h2>
                  <button className="text-link-btn" onClick={() => setActiveMenu('restaurants')}>
                    View All Restaurants ({restaurants.length}) <i className="fa-solid fa-arrow-right"></i>
                  </button>
                </div>
                <RestaurantGrid
                  restaurants={filteredRestaurants.slice(0, 3)}
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  onClearSearch={() => setSearchTerm('')}
                  selectedCuisine={selectedCuisine}
                  onCuisineSelect={setSelectedCuisine}
                  cuisineOptions={cuisineOptions}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                  onBookNow={handleOpenBookingModal}
                  isFavoritesOnly={false}
                />
              </section>

              <CuisineSection
                restaurants={restaurants}
                onSelectCuisine={(cuisine) => {
                  setSelectedCuisine(cuisine);
                  setActiveMenu('restaurants');
                }}
              />
            </div>
          )}

          {/* RESTAURANTS TAB */}
          {activeMenu === 'restaurants' && (
            <div className="tab-view fade-in">
              <RestaurantGrid
                restaurants={filteredRestaurants}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                onClearSearch={() => setSearchTerm('')}
                selectedCuisine={selectedCuisine}
                onCuisineSelect={setSelectedCuisine}
                cuisineOptions={cuisineOptions}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                onBookNow={handleOpenBookingModal}
              />
            </div>
          )}

          {/* MY RESERVATIONS TAB */}
          {activeMenu === 'reservation' && (
            <div className="tab-view fade-in">
              <ReservationList
                reservations={reservations}
                onOpenReceipt={(res) => setSelectedReceipt(res)}
                onCancelReservation={handleCancelReservation}
                onOpenBookingModal={handleOpenBookingModal}
              />
            </div>
          )}

          {/* FAVORITES TAB */}
          {activeMenu === 'favorites' && (
            <div className="tab-view fade-in">
              <RestaurantGrid
                restaurants={favoriteRestaurants}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                onBookNow={handleOpenBookingModal}
                isFavoritesOnly={true}
              />
            </div>
          )}

          {/* PROFILE TAB */}
          {activeMenu === 'profile' && (
            <div className="tab-view fade-in">
              <ProfileCard
                currentUser={currentUser}
                reservationsCount={reservations.length}
                favoritesCount={favorites.length}
                onSaveProfile={handleSaveProfile}
              />
            </div>
          )}

          <footer>
            <p>© 2026 Fork & Seat Restaurant Management System. All Rights Reserved.</p>
          </footer>
        </main>
      </div>

      {showBookingModal && (
        <BookingModal
          selectedRestaurant={selectedRestaurant}
          restaurants={restaurants}
          onClose={() => setShowBookingModal(false)}
          onConfirm={handleConfirmBooking}
        />
      )}

      {selectedReceipt && (
        <ReceiptModal
          reservation={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
};

export default DashboardPage;
