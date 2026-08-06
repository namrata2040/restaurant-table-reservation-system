import React, { useState } from 'react';

const AdminUsersTable = ({ users = [], onToggleRole }) => {
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      (u.username && u.username.toLowerCase().includes(q)) ||
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q))
    );
  });

  return (
    <div className="admin-section-card">
      <div className="card-header-flex">
        <h2><i className="fa-solid fa-users-gear"></i> Registered User Management & Permissions</h2>
        <div className="search-input-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Full Name</th>
              <th>Email Address</th>
              <th>Phone</th>
              <th>Current Role</th>
              <th>Role Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((u) => (
                <tr key={u._id || u.id}>
                  <td><strong>{u.username}</strong></td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || 'N/A'}</td>
                  <td>
                    <span className={`role-badge ${u.role === 'admin' ? 'admin' : 'customer'}`}>
                      {u.role === 'admin' ? '👑 Admin' : '👤 Customer'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`btn-sm ${u.role === 'admin' ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => onToggleRole(u._id || u.id, u.role === 'admin' ? 'user' : 'admin')}
                    >
                      Toggle to {u.role === 'admin' ? 'Customer' : 'Admin'}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="empty-table-cell">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsersTable;
