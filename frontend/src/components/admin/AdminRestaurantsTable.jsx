import React from 'react';

const AdminRestaurantsTable = ({ restaurants = [], onOpenAddModal, onOpenEditModal, onDeleteRestaurant }) => {
  return (
    <div className="admin-section-card">
      <div className="card-header-flex">
        <h2><i className="fa-solid fa-store"></i> Restaurant Inventory Management</h2>
        <button className="btn-primary" onClick={onOpenAddModal} type="button">
          <i className="fa-solid fa-plus"></i> Add New Restaurant
        </button>
      </div>

      <div className="table-responsive">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Venue Image</th>
              <th>Restaurant Name</th>
              <th>Cuisine</th>
              <th>Location</th>
              <th>Rating</th>
              <th>Seating Capacity</th>
              <th>Total Tables</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {restaurants.length > 0 ? (
              restaurants.map((rest) => (
                <tr key={rest._id}>
                  <td>
                    <img
                      src={rest.image || '/royalSpice.png'}
                      alt={rest.name}
                      className="table-thumb"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/royalSpice.png';
                      }}
                    />
                  </td>
                  <td><strong>{rest.name}</strong></td>
                  <td><span className="cuisine-pill">{rest.cuisine}</span></td>
                  <td><i className="fa-solid fa-location-dot"></i> {rest.location}</td>
                  <td><i className="fa-solid fa-star gold-star"></i> {rest.rating}</td>
                  <td>{rest.capacity} Seats</td>
                  <td>{rest.tablesCount} Tables</td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => onOpenEditModal(rest)}
                      >
                        <i className="fa-solid fa-pen"></i> Edit
                      </button>
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        onClick={() => onDeleteRestaurant(rest._id)}
                      >
                        <i className="fa-solid fa-trash"></i> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="empty-table-cell">
                  No restaurants registered in inventory.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminRestaurantsTable;
