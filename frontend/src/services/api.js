// ========================================================
// CENTRALIZED API SERVICE LAYER
// ========================================================

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

// Restaurants APIs
export const fetchRestaurants = async () => {
  const res = await fetch('/restaurants', { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to fetch restaurants');
  return res.json();
};

export const createRestaurantApi = async (data) => {
  const res = await fetch('/restaurants', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create restaurant');
  return res.json();
};

export const updateRestaurantApi = async (id, data) => {
  const res = await fetch(`/restaurants/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update restaurant');
  return res.json();
};

export const deleteRestaurantApi = async (id) => {
  const res = await fetch(`/restaurants/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete restaurant');
  return res.json();
};

// Reservations APIs
export const fetchUserReservations = async (userId) => {
  const res = await fetch(`/reservations/user/${userId}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to fetch user reservations');
  return res.json();
};

export const fetchAllReservationsApi = async () => {
  const res = await fetch('/reservations/all', { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to fetch all reservations');
  return res.json();
};

export const createReservationApi = async (payload) => {
  const res = await fetch('/reservations', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || 'Failed to create reservation');
  }
  return res.json();
};

export const cancelReservationApi = async (id) => {
  const res = await fetch(`/reservations/${id}/cancel`, {
    method: 'PUT',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to cancel reservation');
  return res.json();
};

export const updateReservationStatusApi = async (id, status) => {
  const res = await fetch(`/reservations/${id}/status`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error('Failed to update reservation status');
  return res.json();
};

export const deleteReservationApi = async (id) => {
  const res = await fetch(`/reservations/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete reservation');
  return res.json();
};

// Users APIs
export const fetchUsersApi = async () => {
  const res = await fetch('/users', { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
};

export const updateUserProfileApi = async (userId, data) => {
  const res = await fetch(`/users/${userId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update profile');
  return res.json();
};

export const updateUserRoleApi = async (userId, role) => {
  const res = await fetch(`/users/${userId}/role`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ role })
  });
  if (!res.ok) throw new Error('Failed to update user role');
  return res.json();
};
