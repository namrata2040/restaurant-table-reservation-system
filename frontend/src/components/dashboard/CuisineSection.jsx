import React from 'react';

const CUISINE_ICONS = {
  'italian': 'fa-pizza-slice',
  'chinese': 'fa-bowl-rice',
  'japanese': 'fa-fish',
  'mexican': 'fa-pepper-hot',
  'cafe': 'fa-mug-hot',
  'healthy': 'fa-leaf',
  'fine dining': 'fa-utensils',
};

const CuisineSection = ({ restaurants = [], onSelectCuisine }) => {
  // Build the cuisine cards from the actual restaurant dataset so every card
  // matches real cuisines and never leads to an empty filter result.
  const cuisines = [];
  (restaurants || []).forEach((r) => {
    const c = (r.cuisine || '').trim();
    if (c && !cuisines.some((x) => x.name.toLowerCase() === c.toLowerCase())) {
      const key = c.toLowerCase();
      const icon = Object.keys(CUISINE_ICONS).find((k) => key.includes(k));
      cuisines.push({ name: c, icon: icon ? CUISINE_ICONS[icon] : 'fa-utensils' });
    }
  });

  if (cuisines.length === 0) return null;

  return (
    <section className="cuisine-section">
      <h2>Explore by Cuisine</h2>
      <div className="cuisine-container">
        {cuisines.map((c) => (
          <div
            key={c.name}
            className="cuisine-card"
            onClick={() => onSelectCuisine(c.name)}
          >
            <i className={`fa-solid ${c.icon}`}></i>
            <h4>{c.name}</h4>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CuisineSection;
