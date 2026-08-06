import React, { useState } from 'react';

const AdminReservationsTable = ({ reservations = [], onStatusChange, onDeleteReservation }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredReservations = reservations.filter((r) => {
    const q = search.toLowerCase();
    const matchesSearch = (
      r.restaurantName.toLowerCase().includes(q) ||
      (r.userUsername && r.userUsername.toLowerCase().includes(q)) ||
      (r.location && r.location.toLowerCase().includes(q)) ||
      (r.tableNo && r.tableNo.toLowerCase().includes(q))
    );

    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="admin-section-card">
      <div className="card-header-flex">
        <h2><i className="fa-solid fa-calendar-check"></i> System-Wide Reservation Control</h2>
        <div className="controls-group">
          <div className="search-input-box">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              placeholder="Search reservations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Restaurant</th>
              <th>Date & Time</th>
              <th>Guests</th>
              <th>Table</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReservations.length > 0 ? (
              filteredReservations.map((resItem) => (
                <tr key={resItem._id}>
                  <td><span className="id-badge">#{resItem._id.substring(0, 8)}</span></td>
                  <td>
                    <strong>{resItem.userUsername || 'Customer'}</strong>
                    <div className="sub-text">{resItem.userEmail || ''}</div>
                  </td>
                  <td>
                    <strong>{resItem.restaurantName}</strong>
                    <div className="sub-text">{resItem.location}</div>
                  </td>
                  <td>
                    <div>{resItem.date}</div>
                    <div className="sub-text">{resItem.time} ({resItem.meal || 'Dinner'})</div>
                  </td>
                  <td>{resItem.guests} Guests</td>
                  <td><span className="table-tag">{resItem.tableNo}</span></td>
                  <td>
                    <span className={`status-badge ${resItem.status.toLowerCase()}`}>
                      {resItem.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <select
                        className="status-select-sm"
                        value={resItem.status}
                        onChange={(e) => onStatusChange(resItem._id, e.target.value)}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        className="icon-action-btn delete"
                        title="Delete Reservation"
                        onClick={() => onDeleteReservation(resItem._id)}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="empty-table-cell">
                  No reservations matching your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReservationsTable;
