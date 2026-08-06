import React from 'react';
import RestaurantCard from './RestaurantCard';

const RestaurantGrid = ({
  restaurants = [],
  searchTerm = '',
  onSearchChange,
  onClearSearch,
  selectedCuisine = 'All',
  onCuisineSelect,
  cuisineOptions,
  favorites = [],
  onToggleFavorite,
  onBookNow,
  isFavoritesOnly = false
}) => {
  // Derive filter pills from the FULL restaurant dataset (when the parent does
  // not pass them) so every pill matches a real cuisine in the data.
  const cuisinesList =
    cuisineOptions && cuisineOptions.length > 0
      ? cuisineOptions
      : ['All'].concat(
          Array.from(
            new Set(
              restaurants
                .map((r) => (r.cuisine || '').trim())
                .filter((c) => c && c.toLowerCase() !== 'all')
            )
          )
        );

  return (
    <div>
      {!isFavoritesOnly && (
        <section className="search-filter-section">
          <div className="search-box">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              id="searchInput"
              placeholder="Search by restaurant name, cuisine or location..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchTerm && (
              <button className="clear-btn" onClick={onClearSearch} type="button">
                <i className="fa-solid fa-xmark"></i>
              </button>
            )}
          </div>

          <div className="filter-pills-row">
            <span className="filter-label">Filter Cuisine:</span>
            {cuisinesList.map((c) => (
              <button
                key={c}
                type="button"
                className={`pill-btn ${selectedCuisine === c ? 'active' : ''}`}
                onClick={() => onCuisineSelect(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="restaurants-section">
        <div className="results-counter">
          {isFavoritesOnly
            ? `You have ${restaurants.length} saved favorite restaurant${restaurants.length !== 1 ? 's' : ''}`
            : `Showing ${restaurants.length} Restaurant${restaurants.length !== 1 ? 's' : ''}`}
        </div>

        <div className="restaurant-grid">
          {restaurants.length > 0 ? (
            restaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant._id}
                restaurant={restaurant}
                isFavorite={favorites.includes(restaurant._id)}
                onToggleFavorite={onToggleFavorite}
                onBookNow={onBookNow}
              />
            ))
          ) : (
            <div className="empty-state-card full-grid">
              <i className={`fa-solid ${isFavoritesOnly ? 'fa-heart-crack' : 'fa-utensils'}`}></i>
              <h3>{isFavoritesOnly ? 'No Favorite Restaurants Saved' : 'No Restaurants Found'}</h3>
              <p>
                {isFavoritesOnly
                  ? 'Click the heart icon on any restaurant card to bookmark your favorites here!'
                  : 'No dining venues matched your current search or cuisine filter.'}
              </p>
              {!isFavoritesOnly && (
                <button
                  className="btn-secondary"
                  onClick={() => {
                    onClearSearch();
                    onCuisineSelect('All');
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default RestaurantGrid;
