import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const AdminDashboardPage = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Data states
  const [reservations, setReservations] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [resSearch, setResSearch] = useState('');
  const [resStatusFilter, setResStatusFilter] = useState('All');
  const [userSearch, setUserSearch] = useState('');

  // Restaurant Modal state
  const [showRestModal, setShowRestModal] = useState(false);
  const [editingRest, setEditingRest] = useState(null);
  const [restForm, setRestForm] = useState({
    name: '',
    cuisine: '',
    location: '',
    rating: 4.5,
    image: '/royalSpice.png',
    description: '',
    capacity: 50,
    tablesCount: 12,
    phone: '',
    openingHours: '11:00 AM - 11:00 PM'
  });

  const navigate = useNavigate();

  const getAuthHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    };
  };

  useEffect(() => {
    // Check local storage for user auth state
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
    const headers = getAuthHeaders();
    try {
      // Fetch all reservations
      const resRes = await fetch('/reservations/all', { headers });
      if (resRes.ok) {
        const resData = await resRes.json();
        setReservations(resData);
      }

      // Fetch restaurants
      const restRes = await fetch('/restaurants', { headers });
      if (restRes.ok) {
        const restData = await restRes.json();
        setRestaurants(restData);
      }

      // Fetch all users
      const usersRes = await fetch('/users', { headers });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Reservation Status Change
  const handleUpdateResStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/reservations/${id}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setReservations(prev =>
          prev.map(r => (r._id === id ? { ...r, status: newStatus } : r))
        );
      } else {
        alert('Could not update status');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating status');
    }
  };

  // Delete Reservation
  const handleDeleteReservation = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reservation record?')) return;
    try {
      const res = await fetch(`/reservations/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setReservations(prev => prev.filter(r => r._id !== id));
      } else {
        alert('Could not delete reservation');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add / Edit Restaurant Submit
  const handleSaveRestaurant = async (e) => {
    e.preventDefault();
    if (!restForm.name || !restForm.cuisine || !restForm.location) {
      alert('Please fill out Name, Cuisine, and Location');
      return;
    }

    try {
      let res;
      if (editingRest) {
        res = await fetch(`/restaurants/${editingRest._id}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify(restForm)
        });
      } else {
        res = await fetch('/restaurants', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(restForm)
        });
      }

      if (res.ok) {
        alert(editingRest ? 'Restaurant updated!' : 'Restaurant added!');
        setShowRestModal(false);
        setEditingRest(null);
        fetchData();
      } else {
        alert('Failed to save restaurant');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving restaurant');
    }
  };

  // Delete Restaurant
  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm('Are you sure you want to delete this restaurant?')) return;
    try {
      const res = await fetch(`/restaurants/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setRestaurants(prev => prev.filter(r => r._id !== id));
      } else {
        alert('Could not delete restaurant');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle User Role
  const handleToggleUserRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await fetch(`/users/${userId}/role`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: newRole })
      });

      if (res.ok) {
        setUsers(prev =>
          prev.map(u => (u._id === userId || u.id === userId ? { ...u, role: newRole } : u))
        );
      } else {
        alert('Failed to update user role');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openAddRestModal = () => {
    setEditingRest(null);
    setRestForm({
      name: '',
      cuisine: '',
      location: '',
      rating: 4.8,
      image: '/royalSpice.png',
      description: '',
      capacity: 50,
      tablesCount: 12,
      phone: '+1 (555) 000-0000',
      openingHours: '11:00 AM - 11:00 PM'
    });
    setShowRestModal(true);
  };

  const openEditRestModal = (rest) => {
    setEditingRest(rest);
    setRestForm({
      name: rest.name || '',
      cuisine: rest.cuisine || '',
      location: rest.location || '',
      rating: rest.rating || 4.5,
      image: rest.image || '/royalSpice.png',
      description: rest.description || '',
      capacity: rest.capacity || 50,
      tablesCount: rest.tablesCount || 12,
      phone: rest.phone || '',
      openingHours: rest.openingHours || '11:00 AM - 11:00 PM'
    });
    setShowRestModal(true);
  };

  // Calculated Stats
  const totalReservations = reservations.length;
  const confirmedReservations = reservations.filter(r => r.status === 'Confirmed').length;
  const completedReservations = reservations.filter(r => r.status === 'Completed').length;
  const totalGuests = reservations.reduce((sum, r) => sum + (Number(r.guests) || 0), 0);
  const totalRevenueEst = reservations.reduce((sum, r) => sum + (Number(r.priceEstimate) || (Number(r.guests) * 30)), 0);

  // Filtered reservations
  const filteredReservations = reservations.filter(r => {
    const matchesSearch =
      (r.userUsername || '').toLowerCase().includes(resSearch.toLowerCase()) ||
      (r.restaurantName || '').toLowerCase().includes(resSearch.toLowerCase()) ||
      (r.location || '').toLowerCase().includes(resSearch.toLowerCase());
    const matchesStatus = resStatusFilter === 'All' || r.status === resStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered users
  const filteredUsers = users.filter(u =>
    (u.name || '').toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.username || '').toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="admin-body">
      {/* Admin Header */}
      <header className="admin-header">
        <div className="admin-brand" onClick={() => navigate('/')}>
          <img src="/logo.png" alt="Fork & Seat" />
          <h2>Fork & Seat Admin</h2>
        </div>

        <div className="admin-user-info">
          <span className="admin-badge">Admin Workspace</span>
          <span style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
            Hello, <strong>{currentUser?.name || 'Admin'}</strong>
          </span>
          <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => navigate('/dashboard')}>
            User View
          </button>
          <button className="admin-btn admin-btn-sm" onClick={() => {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('authToken');
            navigate('/login');
          }}>
            Logout
          </button>
        </div>
      </header>

      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <button
            className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Analytics & Overview
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'reservations' ? 'active' : ''}`}
            onClick={() => setActiveTab('reservations')}
          >
            📅 Reservations ({reservations.length})
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'restaurants' ? 'active' : ''}`}
            onClick={() => setActiveTab('restaurants')}
          >
            🍽️ Restaurants & Seating
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            👥 User Management
          </button>
        </aside>

        {/* Main Content Area */}
        <main className="admin-main">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div>
              <div className="admin-title-row">
                <h1>Dashboard Overview</h1>
                <button className="admin-btn" onClick={openAddRestModal}>
                  + Add Restaurant
                </button>
              </div>

              {/* Stats Cards */}
              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <div className="admin-stat-header">
                    <span>Total Reservations</span>
                    <span>📅</span>
                  </div>
                  <div className="admin-stat-value">{totalReservations}</div>
                  <div className="admin-stat-sub">{confirmedReservations} Confirmed, {completedReservations} Completed</div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-header">
                    <span>Total Guests Served</span>
                    <span>👥</span>
                  </div>
                  <div className="admin-stat-value">{totalGuests}</div>
                  <div className="admin-stat-sub">Across all bookings</div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-header">
                    <span>Est. Booking Value</span>
                    <span>💵</span>
                  </div>
                  <div className="admin-stat-value">${totalRevenueEst}</div>
                  <div className="admin-stat-sub">+18% vs last month</div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-header">
                    <span>Active Restaurants</span>
                    <span>🏬</span>
                  </div>
                  <div className="admin-stat-value">{restaurants.length}</div>
                  <div className="admin-stat-sub">Full Seating Capacity</div>
                </div>
              </div>

              {/* Recent Bookings Stream */}
              <div className="admin-card">
                <div className="admin-card-header">
                  <h3>Recent Reservations Stream</h3>
                  <button className="admin-btn admin-btn-outline admin-btn-sm" onClick={() => setActiveTab('reservations')}>
                    View All
                  </button>
                </div>
                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Restaurant</th>
                        <th>Date & Time</th>
                        <th>Guests</th>
                        <th>Table</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.slice(0, 5).map(res => (
                        <tr key={res._id}>
                          <td>
                            <strong>{res.userUsername}</strong>
                          </td>
                          <td>{res.restaurantName} ({res.location})</td>
                          <td>{res.date} at {res.time}</td>
                          <td>{res.guests} Guests</td>
                          <td>{res.tableNo}</td>
                          <td>
                            <span className={`status-pill status-${(res.status || 'Confirmed').toLowerCase()}`}>
                              {res.status || 'Confirmed'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RESERVATIONS */}
          {activeTab === 'reservations' && (
            <div>
              <div className="admin-title-row">
                <h1>Reservation Management</h1>
                <span className="admin-badge">{filteredReservations.length} Matching</span>
              </div>

              <div className="admin-search-bar">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Search user, restaurant, or location..."
                  value={resSearch}
                  onChange={e => setResSearch(e.target.value)}
                  style={{ flex: 1 }}
                />
                <select
                  className="admin-input"
                  value={resStatusFilter}
                  onChange={e => setResStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="admin-card">
                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Customer</th>
                        <th>Restaurant</th>
                        <th>Meal / Date</th>
                        <th>Time</th>
                        <th>Guests & Table</th>
                        <th>Requests</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReservations.length === 0 ? (
                        <tr>
                          <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: '#e2b4bd' }}>
                            No reservations found.
                          </td>
                        </tr>
                      ) : (
                        filteredReservations.map(res => (
                          <tr key={res._id}>
                            <td style={{ fontSize: '0.75rem', color: '#e2b4bd' }}>{res._id.slice(-6)}</td>
                            <td>
                              <strong>{res.userUsername}</strong>
                            </td>
                            <td>{res.restaurantName}<br/><span style={{ fontSize: '0.8rem', color: '#e2b4bd' }}>{res.location}</span></td>
                            <td>{res.meal}<br/>{res.date}</td>
                            <td>{res.time}</td>
                            <td>{res.guests} PPL<br/><span style={{ fontSize: '0.8rem', color: '#f6b93b' }}>{res.tableNo}</span></td>
                            <td style={{ fontSize: '0.8rem', maxWidth: '150px' }}>{res.specialRequests || '—'}</td>
                            <td>
                              <select
                                className="admin-input"
                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                                value={res.status || 'Confirmed'}
                                onChange={e => handleUpdateResStatus(res._id, e.target.value)}
                              >
                                <option value="Confirmed">Confirmed</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td>
                              <button
                                className="admin-btn admin-btn-secondary admin-btn-sm"
                                style={{ backgroundColor: '#ef4444', color: '#fff', marginLeft: '0.3rem' }}
                                onClick={() => handleDeleteReservation(res._id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: RESTAURANTS */}
          {activeTab === 'restaurants' && (
            <div>
              <div className="admin-title-row">
                <h1>Restaurant Inventory & Tables</h1>
                <button className="admin-btn" onClick={openAddRestModal}>
                  + Add New Restaurant
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
                {restaurants.map(rest => (
                  <div key={rest._id} className="admin-card" style={{ padding: '1.2rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                      <img
                        src={rest.image}
                        alt={rest.name}
                        style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                      <div>
                        <h3 style={{ margin: '0 0 0.3rem 0', fontSize: '1.1rem', color: '#f6b93b' }}>{rest.name}</h3>
                        <div style={{ fontSize: '0.85rem', color: '#e2b4bd' }}>{rest.cuisine} • {rest.location}</div>
                        <div style={{ fontSize: '0.85rem', color: '#f6b93b', marginTop: '0.25rem' }}>
                          ⭐ {rest.rating} / 5.0
                        </div>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.85rem', color: '#ffffff', margin: '0 0 1rem 0' }}>
                      {rest.description || 'Fine dining establishment.'}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#e2b4bd', borderTop: '1px solid #6e1528', paddingTop: '0.75rem', marginBottom: '1rem' }}>
                      <span>🪑 Capacity: <strong>{rest.capacity || 50} Seats</strong></span>
                      <span>🍽️ Tables: <strong>{rest.tablesCount || 12} Tables</strong></span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="admin-btn admin-btn-outline admin-btn-sm" style={{ flex: 1 }} onClick={() => openEditRestModal(rest)}>
                        Edit Details
                      </button>
                      <button className="admin-btn admin-btn-secondary admin-btn-sm" style={{ backgroundColor: '#ef4444', color: '#fff' }} onClick={() => handleDeleteRestaurant(rest._id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: USERS */}
          {activeTab === 'users' && (
            <div>
              <div className="admin-title-row">
                <h1>Registered Users & Roles</h1>
                <span className="admin-badge">{users.length} Users Total</span>
              </div>

              <div className="admin-search-bar">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Search user name or email..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>

              <div className="admin-card">
                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Username</th>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Current Role</th>
                        <th>Role Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(u => (
                        <tr key={u._id || u.id}>
                          <td><strong>{u.username}</strong></td>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td>{u.phone}</td>
                          <td>
                            <span className="admin-badge" style={{
                              backgroundColor: u.role === 'admin' ? '#f6b93b' : 'rgba(255, 255, 255, 0.2)',
                              color: u.role === 'admin' ? '#000' : '#fff'
                            }}>
                              {u.role || 'user'}
                            </span>
                          </td>
                          <td>
                            <button
                              className="admin-btn admin-btn-outline admin-btn-sm"
                              onClick={() => handleToggleUserRole(u._id || u.id, u.role || 'user')}
                            >
                              Make {u.role === 'admin' ? 'User' : 'Admin'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* RESTAURANT MODAL */}
      {showRestModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3>{editingRest ? 'Edit Restaurant' : 'Add New Restaurant'}</h3>
              <button className="admin-close-btn" onClick={() => setShowRestModal(false)}>×</button>
            </div>

            <form onSubmit={handleSaveRestaurant}>
              <div className="admin-form-group">
                <label>Restaurant Name</label>
                <input
                  type="text"
                  value={restForm.name}
                  onChange={e => setRestForm({ ...restForm, name: e.target.value })}
                  placeholder="e.g. Sapphire Bistro"
                  required
                />
              </div>

              <div className="admin-grid-2">
                <div className="admin-form-group">
                  <label>Cuisine Type</label>
                  <input
                    type="text"
                    value={restForm.cuisine}
                    onChange={e => setRestForm({ ...restForm, cuisine: e.target.value })}
                    placeholder="e.g. French Fine Dining"
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label>Location City</label>
                  <input
                    type="text"
                    value={restForm.location}
                    onChange={e => setRestForm({ ...restForm, location: e.target.value })}
                    placeholder="e.g. New York"
                    required
                  />
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="admin-form-group">
                  <label>Rating (1-5)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={restForm.rating}
                    onChange={e => setRestForm({ ...restForm, rating: e.target.value })}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Seating Capacity</label>
                  <input
                    type="number"
                    value={restForm.capacity}
                    onChange={e => setRestForm({ ...restForm, capacity: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Image Path / URL</label>
                <input
                  type="text"
                  value={restForm.image}
                  onChange={e => setRestForm({ ...restForm, image: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>Description</label>
                <textarea
                  value={restForm.description}
                  onChange={e => setRestForm({ ...restForm, description: e.target.value })}
                  placeholder="Short overview of the restaurant..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="admin-btn admin-btn-outline" onClick={() => setShowRestModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn">
                  {editingRest ? 'Update Restaurant' : 'Save Restaurant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
