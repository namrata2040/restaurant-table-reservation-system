import React from 'react';

const RestaurantCard = ({ restaurant, isFavorite, onToggleFavorite, onBookNow }) => {
  return (
    <div className="restaurant-card">
      <div className="card-img-wrapper">
        <img
          src={restaurant.image || '/royalSpice.png'}
          alt={restaurant.name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/royalSpice.png';
          }}
        />
        <button
          type="button"
          className={`fav-toggle-btn ${isFavorite ? 'active' : ''}`}
          onClick={() => onToggleFavorite(restaurant._id)}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <i className="fa-solid fa-heart"></i>
        </button>
        <span className="rating-badge">
          <i className="fa-solid fa-star"></i> {restaurant.rating || '4.5'}
        </span>
      </div>
      <div className="restaurant-info">
        <h3>{restaurant.name}</h3>
        <p className="cuisine-tag">{restaurant.cuisine}</p>
        <p className="location-text"><i className="fa-solid fa-location-dot"></i> {restaurant.location}</p>
        <button
          type="button"
          className="btn-primary full-width"
          onClick={() => onBookNow(restaurant)}
        >
          Reserve Table
        </button>
      </div>
    </div>
  );
};

export default RestaurantCard;
