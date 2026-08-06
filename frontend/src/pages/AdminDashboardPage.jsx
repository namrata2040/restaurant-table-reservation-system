import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import AdminSidebar from '../components/common/AdminSidebar';
import AdminStatsRow from '../components/admin/AdminStatsRow';
import AdminReservationsTable from '../components/admin/AdminReservationsTable';
import AdminRestaurantsTable from '../components/admin/AdminRestaurantsTable';
import AdminUsersTable from '../components/admin/AdminUsersTable';
import AdminRestaurantModal from '../components/admin/AdminRestaurantModal';
import {
  fetchAllReservationsApi,
  fetchRestaurants,
  fetchUsersApi,
  updateReservationStatusApi,
  deleteReservationApi,
  createRestaurantApi,
  updateRestaurantApi,
  deleteRestaurantApi,
  updateUserRoleApi
} from '../services/api';
import '../styles/admin.css';

const AdminDashboardPage = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const [reservations, setReservations] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Restaurant Modal state
  const [showRestModal, setShowRestModal] = useState(false);
  const [editingRest, setEditingRest] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    let userObj = null;

    if (userStr) {
      try {
        userObj = JSON.parse(userStr);
      } catch (e) {
        console.error(e);
      }
    }

    if (!userObj || userObj.role !== 'admin') {
      alert('Access Denied. Admin privileges required.');
      navigate('/login');
      return;
    }

    setCurrentUser(userObj);
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resData, restData, usersData] = await Promise.all([
        fetchAllReservationsApi().catch(() => []),
        fetchRestaurants().catch(() => []),
        fetchUsersApi().catch(() => [])
      ]);
      setReservations(resData);
      setRestaurants(restData);
      setUsers(usersData);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (resId, newStatus) => {
    try {
      await updateReservationStatusApi(resId, newStatus);
      alert(`Reservation status updated to ${newStatus}`);
      setReservations((prev) =>
        prev.map((r) => (r._id === resId ? { ...r, status: newStatus } : r))
      );
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const handleDeleteReservation = async (resId) => {
    if (!window.confirm('Are you sure you want to delete this reservation?')) return;
    try {
      await deleteReservationApi(resId);
      alert('Reservation deleted');
      setReservations((prev) => prev.filter((r) => r._id !== resId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete reservation');
    }
  };

  const handleSaveRestaurant = async (formData) => {
    try {
      if (editingRest) {
        await updateRestaurantApi(editingRest._id, formData);
        alert('Restaurant updated successfully');
      } else {
        await createRestaurantApi(formData);
        alert('Restaurant added successfully');
      }
      setShowRestModal(false);
      setEditingRest(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error saving restaurant');
    }
  };

  const handleDeleteRestaurant = async (restId) => {
    if (!window.confirm('Are you sure you want to delete this restaurant?')) return;
    try {
      await deleteRestaurantApi(restId);
      alert('Restaurant deleted');
      setRestaurants((prev) => prev.filter((r) => r._id !== restId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete restaurant');
    }
  };

  const handleToggleUserRole = async (userId, newRole) => {
    if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return;
    try {
      await updateUserRoleApi(userId, newRole);
      alert('User role updated');
      setUsers((prev) =>
        prev.map((u) => ((u._id === userId || u.id === userId) ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      console.error(err);
      alert('Failed to update user role');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    alert('Admin logged out successfully');
    navigate('/login');
  };

  // Metrics calculations
  const totalGuests = reservations.reduce((acc, r) => acc + (Number(r.guests) || 0), 0);
  const totalRevenue = reservations
    .filter((r) => r.status === 'Confirmed' || r.status === 'Completed')
    .reduce((acc, r) => acc + (r.priceEstimate || (Number(r.guests) * 30) || 0), 0);

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'reservations':
        return { title: 'Reservation Control Center', subtitle: 'View, filter, and change system-wide reservation statuses.' };
      case 'restaurants':
        return { title: 'Restaurant Inventory CRUD', subtitle: 'Manage dining venues, seating capacities, and table counts.' };
      case 'users':
        return { title: 'User Account & Permission Management', subtitle: 'Manage registered user accounts and elevate admin permissions.' };
      default:
        return { title: 'Admin Executive Dashboard', subtitle: 'Real-time analytics and management controls for Fork & Seat.' };
    }
  };

  const headerInfo = getHeaderTitle();

  return (
    <div className="admin-page-body">
      {isMobileOpen && (
        <div className="mobile-overlay" onClick={() => setIsMobileOpen(false)}></div>
      )}

      <div className="admin-container">
        <AdminSidebar
          activeTab={activeTab}
          onTabClick={(tab) => {
            setActiveTab(tab);
            setIsMobileOpen(false);
          }}
          currentUser={currentUser}
          onLogout={handleLogout}
          isMobileOpen={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
        />

        <main className="admin-main-content">
          <Header
            title={headerInfo.title}
            subtitle={headerInfo.subtitle}
            currentUser={currentUser}
            onOpenMobileMenu={() => setIsMobileOpen(true)}
            onNavigateProfile={() => navigate('/dashboard')}
          />

          {loading ? (
            <div className="loading-spinner-container">
              <i className="fa-solid fa-spinner fa-spin"></i>
              <p>Loading Admin Management Data...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="tab-view fade-in">
                  <AdminStatsRow
                    totalReservations={reservations.length}
                    totalGuests={totalGuests}
                    totalRevenue={totalRevenue}
                    activeRestaurants={restaurants.length}
                  />

                  <AdminReservationsTable
                    reservations={reservations.slice(0, 5)}
                    onStatusChange={handleStatusChange}
                    onDeleteReservation={handleDeleteReservation}
                  />

                  <AdminRestaurantsTable
                    restaurants={restaurants.slice(0, 4)}
                    onOpenAddModal={() => {
                      setEditingRest(null);
                      setShowRestModal(true);
                    }}
                    onOpenEditModal={(rest) => {
                      setEditingRest(rest);
                      setShowRestModal(true);
                    }}
                    onDeleteRestaurant={handleDeleteRestaurant}
                  />
                </div>
              )}

              {activeTab === 'reservations' && (
                <div className="tab-view fade-in">
                  <AdminReservationsTable
                    reservations={reservations}
                    onStatusChange={handleStatusChange}
                    onDeleteReservation={handleDeleteReservation}
                  />
                </div>
              )}

              {activeTab === 'restaurants' && (
                <div className="tab-view fade-in">
                  <AdminRestaurantsTable
                    restaurants={restaurants}
                    onOpenAddModal={() => {
                      setEditingRest(null);
                      setShowRestModal(true);
                    }}
                    onOpenEditModal={(rest) => {
                      setEditingRest(rest);
                      setShowRestModal(true);
                    }}
                    onDeleteRestaurant={handleDeleteRestaurant}
                  />
                </div>
              )}

              {activeTab === 'users' && (
                <div className="tab-view fade-in">
                  <AdminUsersTable
                    users={users}
                    onToggleRole={handleToggleUserRole}
                  />
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {showRestModal && (
        <AdminRestaurantModal
          editingRestaurant={editingRest}
          onClose={() => {
            setShowRestModal(false);
            setEditingRest(null);
          }}
          onSave={handleSaveRestaurant}
        />
      )}
    </div>
  );
};

export default AdminDashboardPage;
