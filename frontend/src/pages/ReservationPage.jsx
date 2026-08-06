import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchRestaurants } from '../services/api';
import '../styles/reservation.css';

const ReservationPage = () => {
  const [activeNav, setActiveNav] = useState('Home');
  const [location, setLocation] = useState('');
  const [meal, setMeal] = useState('');
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [restaurants, setRestaurants] = useState([]);

  // Menu Category Filter
  const [menuFilter, setMenuFilter] = useState('All');

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (err) {
        console.error(err);
      }
    }

    // Load the SAME restaurant list used by the user/admin dashboards so the
    // homepage always matches the rest of the app.
    fetchRestaurants()
      .then((data) => setRestaurants(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Error loading restaurants:', err));
  }, []);

  // Unique locations derived from the actual restaurant data
  const locations = Array.from(
    new Set(restaurants.map((r) => (r.location || '').trim()).filter(Boolean))
  );

  // Menu tabs derived from the actual restaurant cuisines
  const menuTabs = ['All'].concat(
    Array.from(
      new Set(
        restaurants
          .map((r) => (r.cuisine || '').trim())
          .filter((c) => c && c.toLowerCase() !== 'all')
      )
    )
  );

  const filteredMenuItems = menuFilter === 'All'
    ? restaurants
    : restaurants.filter((item) => (item.cuisine || '').toLowerCase().includes(menuFilter.toLowerCase()));

  const scrollToSection = (sectionId, navName) => {
    setActiveNav(navName);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!location || !meal || !date || !guests) {
      alert('Please fill all reservation details.');
      return;
    }

    // Pick the actual restaurant matching the selected location (from the API data)
    const matchedRestaurant =
      restaurants.find((r) => (r.location || '').toLowerCase() === location.toLowerCase()) ||
      restaurants[0] || { name: 'Royal Spice', location: 'New York' };

    const reservationPayload = {
      userId: currentUser ? currentUser.id : 'user_demo_1',
      userUsername: currentUser ? currentUser.username : 'namrata2040',
      restaurantName: matchedRestaurant.name,
      location: matchedRestaurant.location || location,
      meal,
      date,
      time: '7:30 PM',
      guests: Number(guests),
      tableNo: `Table No. 0${Math.floor(Math.random() * 9) + 1}`,
    };

    try {
      const response = await fetch('/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reservationPayload),
      });

      if (response.ok) {
        alert(
          `Table Reserved Successfully!\n\nLocation: ${location}\nMeal: ${meal}\nDate: ${date}\nGuests: ${guests}\nStatus: Confirmed`
        );
        localStorage.setItem('reservationDetails', JSON.stringify(reservationPayload));
        navigate('/dashboard');
      } else {
        alert('Could not process reservation. Please try again.');
      }
    } catch (error) {
      console.error(error);
      alert('Error creating reservation.');
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      alert('Please fill out all contact form fields.');
      return;
    }
    setContactSubmitted(true);
    alert(`Thank you ${contactName}! Your message has been sent to support@forkandseat.com.`);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const navItems = [
    { name: 'Home', section: 'home' },
    { name: 'About Us', section: 'about' },
    { name: 'Menu', section: 'menu' },
    { name: 'Reviews', section: 'reviews' },
    { name: 'Contact Us', section: 'contact' },
  ];

  return (
    <div className="reservation-page-body">
      {/* STICKY HEADER NAV */}
      <header>
        <nav>
          <div className="logo" onClick={() => scrollToSection('home', 'Home')}>
            <img src="/logo.png" alt="Fork & Seat Logo" />
          </div>

          <ul>
            {navItems.map((item) => (
              <li key={item.name}>
                <a
                  href={`#${item.section}`}
                  className={activeNav === item.name ? 'active' : ''}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.section, item.name);
                  }}
                >
                  {item.name}
                </a>
              </li>
            ))}
          </ul>

          <div className="buttons">
            {currentUser ? (
              <>
                <button
                  type="button"
                  className="signup"
                  onClick={() => navigate('/dashboard')}
                >
                  <i className="fa-solid fa-user" style={{ marginRight: '6px' }}></i>
                  {currentUser.username || currentUser.name}
                </button>
                <button
                  type="button"
                  className="login"
                  onClick={() => navigate('/dashboard')}
                >
                  My Bookings
                </button>
                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    className="signup"
                    style={{ background: '#f6b93b', color: '#000' }}
                    onClick={() => navigate('/admin')}
                  >
                    👑 Admin
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="signup"
                  id="signupBtn"
                  onClick={() => navigate('/signup')}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  className="login"
                  id="loginBtn"
                  onClick={() => navigate('/login')}
                >
                  Log In
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* HERO SECTION (#home) */}
      <section className="main" id="home">
        <div className="overlay">
          <div className="content">
            <h1>
              Find And Reserve <br />
              The Perfect Table <br />
              <span>Near You</span>
            </h1>

            <p>
              Discover top-rated restaurants, explore exquisite menus, and reserve your table instantly.
            </p>
          </div>

          <div className="booking">
            <div className="tabs">
              <button type="button" className="tab active" id="diningTab">
                Fine Dining Table Booking
              </button>
            </div>

            <form id="reservationForm" onSubmit={handleSearch}>
              <div className="form">
                <div className="box">
                  <label htmlFor="location">Location</label>
                  <select
                    id="location"
                    name="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  >
                    <option value="">Select Location</option>
                    {locations.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                <div className="box">
                  <label htmlFor="items">Meal Type</label>
                  <select
                    id="items"
                    name="items"
                    value={meal}
                    onChange={(e) => setMeal(e.target.value)}
                  >
                    <option value="">Select Meal</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Breakfast">Breakfast</option>
                  </select>
                </div>

                <div className="box">
                  <label htmlFor="date">Reservation Date</label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>

                <div className="box">
                  <label htmlFor="guests">Guests</label>
                  <select
                    id="guests"
                    name="guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                  >
                    <option value="">Select Guests</option>
                    <option value="2">2 Guests</option>
                    <option value="4">4 Guests</option>
                    <option value="6">6 Guests</option>
                    <option value="8">8 Guests</option>
                  </select>
                </div>

                <button type="submit" className="search" id="searchBtn">
                  Search & Book Table
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ABOUT US SECTION (#about) */}
      <section className="about-section" id="about">
        <h2 className="section-title">About Fork & Seat</h2>
        <p className="section-subtitle">
          Crafting Unforgettable Culinary Experiences & Instant Table Reservations
        </p>

        <div className="about-grid">
          <div className="about-card">
            <i className="fa-solid fa-utensils"></i>
            <h3>Exquisite Dining</h3>
            <p>
              Partnering with top culinary establishments to bring you handcrafted dishes prepared by renowned chefs.
            </p>
          </div>

          <div className="about-card">
            <i className="fa-solid fa-calendar-check"></i>
            <h3>Instant Booking</h3>
            <p>
              Reserve tables in seconds with real-time confirmation and no waiting lines at your favorite restaurants.
            </p>
          </div>

          <div className="about-card">
            <i className="fa-solid fa-wine-glass"></i>
            <h3>Luxurious Ambiance</h3>
            <p>
              Experience hand-picked dining spaces designed for romantic dinners, family gatherings, and business meals.
            </p>
          </div>

          <div className="about-card">
            <i className="fa-solid fa-star"></i>
            <h3>Curated Quality</h3>
            <p>
              Top-rated Italian, Asian, Fine Dining, and Healthy dining choices verified by culinary critics.
            </p>
          </div>
        </div>
      </section>

      {/* MENU SECTION (#menu) */}
      <section className="menu-section" id="menu">
        <h2 className="section-title">Our Partner Restaurants</h2>
        <p className="section-subtitle">
          The same top-rated venues you can browse and book in your dashboard
        </p>

        <div className="menu-tabs">
          {menuTabs.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`menu-tab-btn ${menuFilter === cat ? 'active' : ''}`}
              onClick={() => setMenuFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredMenuItems.length > 0 ? (
          <div className="menu-grid">
            {filteredMenuItems.map((item) => (
              <div className="menu-card" key={item._id || item.name}>
                <img src={item.image} alt={item.name} />
                <div className="menu-card-info">
                  <div className="menu-card-header">
                    <h3>{item.name}</h3>
                    <span className="menu-price">★ {item.rating || '4.5'}</span>
                  </div>
                  <p className="menu-cuisine-tag">{item.cuisine} • {item.location}</p>
                  <p>{item.description}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setLocation(item.location || '');
                      setMeal('Dinner');
                      scrollToSection('home', 'Home');
                    }}
                  >
                    Book Table at {item.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="menu-grid">
            <div className="menu-card" style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center' }}>
              <p>No restaurants matched this cuisine filter yet.</p>
            </div>
          </div>
        )}
      </section>

      {/* REVIEWS SECTION (#reviews) */}
      <section className="reviews-section" id="reviews">
        <h2 className="section-title">What Our Guests Say</h2>
        <p className="section-subtitle">Real experiences from diners who reserved through Fork & Seat</p>

        <div className="reviews-grid">
          <div className="review-card">
            <div className="stars">
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
            </div>
            <p>
              "Booking a table at Royal Spice through Fork & Seat was completely effortless. The table was ready as soon as we arrived!"
            </p>
            <div className="review-user">
              <div className="avatar">SM</div>
              <div className="user-info">
                <h4>Sarah Miller</h4>
                <span>New York • Verified Diner</span>
              </div>
            </div>
          </div>

          <div className="review-card">
            <div className="stars">
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
            </div>
            <p>
              "Italian Villa was super busy, but our reservation via Fork & Seat saved us over an hour of waiting. Brilliant service!"
            </p>
            <div className="review-user">
              <div className="avatar">DK</div>
              <div className="user-info">
                <h4>David Kumar</h4>
                <span>California • Verified Diner</span>
              </div>
            </div>
          </div>

          <div className="review-card">
            <div className="stars">
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
            </div>
            <p>
              "The best dining reservation platform! Simple interface, instant confirmation, and great restaurant choices."
            </p>
            <div className="review-user">
              <div className="avatar">ER</div>
              <div className="user-info">
                <h4>Emily Roberts</h4>
                <span>Chicago • Verified Diner</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT US SECTION (#contact) */}
      <section className="contact-section" id="contact">
        <h2 className="section-title">Get In Touch</h2>
        <p className="section-subtitle">
          Have questions or need assistance with your reservation? Contact our support team.
        </p>

        <div className="contact-container">
          <div className="contact-info">
            <h3>Fork & Seat Concierge</h3>
            
            <div className="contact-item">
              <i className="fa-solid fa-location-dot"></i>
              <div>
                <strong>Location:</strong>
                <div>123 Gourmet Ave, New York, NY 10001</div>
              </div>
            </div>

            <div className="contact-item">
              <i className="fa-solid fa-phone"></i>
              <div>
                <strong>Phone Support:</strong>
                <div>+1 (555) 234-5678</div>
              </div>
            </div>

            <div className="contact-item">
              <i className="fa-solid fa-envelope"></i>
              <div>
                <strong>Email Address:</strong>
                <div>support@forkandseat.com</div>
              </div>
            </div>

            <div className="contact-item">
              <i className="fa-solid fa-clock"></i>
              <div>
                <strong>Operating Hours:</strong>
                <div>Mon - Sun: 10:00 AM - 11:00 PM</div>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleContactSubmit}>
            <h3>Send Us A Message</h3>

            <input
              type="text"
              placeholder="Your Full Name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Your Email Address"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              required
            />

            <textarea
              rows="4"
              placeholder="How can we help you?"
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              required
            ></textarea>

            <button type="submit">Send Message</button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="footer-content">
          <div>
            <h3 style={{ color: '#f6b93b', margin: '0 0 10px 0' }}>Fork & Seat</h3>
            <p style={{ color: '#ccc', margin: 0, fontSize: '14px' }}>
              Your Premier Restaurant Table Reservation Platform
            </p>
          </div>

          <div className="footer-socials">
            <a href="#" onClick={(e) => e.preventDefault()}><i className="fa-brands fa-facebook-f"></i></a>
            <a href="#" onClick={(e) => e.preventDefault()}><i className="fa-brands fa-instagram"></i></a>
            <a href="#" onClick={(e) => e.preventDefault()}><i className="fa-brands fa-twitter"></i></a>
            <a href="#" onClick={(e) => e.preventDefault()}><i className="fa-brands fa-linkedin-in"></i></a>
          </div>
        </div>
        <p style={{ margin: 0, fontSize: '13px', color: '#aaa' }}>
          © 2026 Fork & Seat. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
};

export default ReservationPage;
