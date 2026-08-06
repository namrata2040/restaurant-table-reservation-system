import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';

const AdminRestaurantModal = ({ editingRestaurant, onClose, onSave }) => {
  const [form, setForm] = useState({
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

  useEffect(() => {
    if (editingRestaurant) {
      setForm({
        name: editingRestaurant.name || '',
        cuisine: editingRestaurant.cuisine || '',
        location: editingRestaurant.location || '',
        rating: editingRestaurant.rating || 4.5,
        image: editingRestaurant.image || '/royalSpice.png',
        description: editingRestaurant.description || '',
        capacity: editingRestaurant.capacity || 50,
        tablesCount: editingRestaurant.tablesCount || 12,
        phone: editingRestaurant.phone || '',
        openingHours: editingRestaurant.openingHours || '11:00 AM - 11:00 PM'
      });
    }
  }, [editingRestaurant]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <Modal
      title={editingRestaurant ? 'Edit Restaurant Entry' : 'Add New Restaurant Venue'}
      icon="fa-solid fa-store"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Restaurant Name</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>
        <div className="form-group">
          <label>Cuisine Category</label>
          <input
            type="text"
            name="cuisine"
            value={form.cuisine}
            onChange={handleChange}
            className="form-control"
            placeholder="e.g. Italian Cuisine, Fine Dining"
            required
          />
        </div>
        <div className="form-group">
          <label>Location City</label>
          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            className="form-control"
            placeholder="e.g. New York, California"
            required
          />
        </div>
        <div className="form-group">
          <label>Image URL</label>
          <input
            type="text"
            name="image"
            value={form.image}
            onChange={handleChange}
            className="form-control"
          />
        </div>
        <div className="form-group">
          <label>Seating Capacity</label>
          <input
            type="number"
            name="capacity"
            value={form.capacity}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>
        <div className="form-group">
          <label>Total Tables Count</label>
          <input
            type="number"
            name="tablesCount"
            value={form.tablesCount}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>
        <div className="form-group">
          <label>Opening Hours</label>
          <input
            type="text"
            name="openingHours"
            value={form.openingHours}
            onChange={handleChange}
            className="form-control"
          />
        </div>
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {editingRestaurant ? 'Save Changes' : 'Create Restaurant'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AdminRestaurantModal;
