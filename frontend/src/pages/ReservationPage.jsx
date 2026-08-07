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

  const [selectedVenue, setSelectedVenue] = useState(null);

  // Menu Category Filter
  const [menuFilter, setMenuFilter] = useState('All');

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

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

    const matchedRestaurant =
      (selectedVenue && (selectedVenue.location || '').toLowerCase() === location.toLowerCase() ? selectedVenue : null) ||
      restaurants.find((r) => (r.location || '').toLowerCase() === location.toLowerCase()) ||
      restaurants[0] || { name: 'Royal Spice', location: 'New York' };

    const reservationPayload = {
      userId: currentUser ? currentUser.id : `guest_${Date.now()}`,
      userUsername: currentUser ? currentUser.username : 'Guest',
      userEmail: currentUser ? currentUser.email : '',
      restaurantName: matchedRestaurant.name,
      location: matchedRestaurant.location || location,
      meal,
      date,
      time: '7:30 PM',
      guests: Number(guests),
      tableNo: `Table No. 0${Math.floor(Math.random() * 9) + 1}`,
    };

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(reservationPayload),
      });

      if (response.ok) {
        alert(
          `✨ Table Reserved Successfully!\n\nRestaurant: ${matchedRestaurant.name}\nLocation: ${location}\nMeal: ${meal}\nDate: ${date}\nGuests: ${guests}\nStatus: Confirmed`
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
      <header className="glass-header">
        <nav>
          <div className="logo" onClick={() => scrollToSection('home', 'Home')}>
            <img src="/logo.png" alt="Fork & Seat Logo" />
            <span className="logo-text">Fork & Seat</span>
          </div>

          <ul className="nav-links">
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
              <div className="user-action-group">
                <button
                  type="button"
                  className="user-profile-btn"
                  onClick={() => navigate('/dashboard')}
                >
                  <i className="fa-solid fa-user-circle"></i>
                  <span>{currentUser.username || currentUser.name}</span>
                </button>
                <button
                  type="button"
                  className="btn-bookings"
                  onClick={() => navigate('/dashboard')}
                >
                  <i className="fa-solid fa-utensils"></i> My Bookings
                </button>
                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    className="btn-admin-badge"
                    onClick={() => navigate('/admin')}
                  >
                    👑 Admin Console
                  </button>
                )}
              </div>
            ) : (
              <>
                <button
                  type="button"
                  className="signup"
                  id="signupBtn"
                  onClick={() => navigate('/signup')}
                >
                  Create Account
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
      <section className="main hero-section" id="home">
        <div className="overlay hero-overlay">
          <div className="hero-content">
            <span className="hero-badge">
              <i className="fa-solid fa-crown"></i> Premier Dining Reservations
            </span>
            <h1>
              Reserve Extraordinary <br />
              Culinary Experiences <br />
              <span className="gradient-highlight">Near You</span>
            </h1>

            <p className="hero-subtext">
              Explore curated menus, handpicked fine dining venues, and book your prime table instantly with guaranteed real-time seating.
            </p>

            <div className="hero-quick-tags">
              <span><i className="fa-solid fa-fire"></i> Trending Places</span>
              <span><i className="fa-solid fa-wine-glass"></i> Fine Dining</span>
              <span><i className="fa-solid fa-clock"></i> Instant Confirmation</span>
            </div>
          </div>

          <div className="booking glass-booking-card">
            <div className="booking-card-header">
              <h3><i className="fa-solid fa-calendar-days"></i> Find & Book A Table</h3>
              <span className="live-status"><i className="fa-solid fa-circle"></i> Live Tables Available</span>
            </div>

            <form id="reservationForm" onSubmit={handleSearch}>
              <div className="form">
                <div className="box">
                  <label htmlFor="location">
                    <i className="fa-solid fa-location-dot"></i> Location
                  </label>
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
                  <label htmlFor="items">
                    <i className="fa-solid fa-utensils"></i> Meal Type
                  </label>
                  <select
                    id="items"
                    name="items"
                    value={meal}
                    onChange={(e) => setMeal(e.target.value)}
                  >
                    <option value="">Select Meal</option>
                    <option value="Dinner">Dinner (Evening)</option>
                    <option value="Lunch">Lunch (Afternoon)</option>
                    <option value="Breakfast">Breakfast (Morning)</option>
                  </select>
                </div>

                <div className="box">
                  <label htmlFor="date">
                    <i className="fa-regular fa-calendar"></i> Date
                  </label>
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
                  <label htmlFor="guests">
                    <i className="fa-solid fa-users"></i> Guests
                  </label>
                  <select
                    id="guests"
                    name="guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                  >
                    <option value="">Select Guests</option>
                    <option value="2">2 Guests (Table for Two)</option>
                    <option value="4">4 Guests (Family Table)</option>
                    <option value="6">6 Guests (Group Seating)</option>
                    <option value="8">8 Guests (VIP Party)</option>
                  </select>
                </div>

                <button type="submit" className="search" id="searchBtn">
                  <i className="fa-solid fa-magnifying-glass"></i> Search & Book
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* STATS HIGHLIGHT BAR */}
      <section className="stats-highlight-bar">
        <div className="stats-container">
          <div className="stat-pill">
            <i className="fa-solid fa-store"></i>
            <div>
              <h4>50+ Venues</h4>
              <p>Curated Dining Partners</p>
            </div>
          </div>
          <div className="stat-pill">
            <i className="fa-solid fa-bolt"></i>
            <div>
              <h4>Instant Booking</h4>
              <p>Zero Waiting Time</p>
            </div>
          </div>
          <div className="stat-pill">
            <i className="fa-solid fa-star"></i>
            <div>
              <h4>4.9 ★ Rating</h4>
              <p>Over 10,000 Diners</p>
            </div>
          </div>
          <div className="stat-pill">
            <i className="fa-solid fa-shield-halved"></i>
            <div>
              <h4>100% Free</h4>
              <p>No Reservation Fees</p>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT US SECTION (#about) */}
      <section className="about-section" id="about">
        <div className="section-header">
          <span className="section-badge">Why Choose Us</span>
          <h2 className="section-title">The Art of Fine Dining & Reservations</h2>
          <p className="section-subtitle">
            Seamless table bookings, exclusive chef specials, and luxury dining spaces tailored for every memorable occasion.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-card">
            <div className="icon-wrapper">
              <i className="fa-solid fa-utensils"></i>
            </div>
            <h3>Exquisite Culinary Selection</h3>
            <p>
              Partnering with top culinary establishments to bring you handcrafted dishes prepared by world-renowned chefs.
            </p>
          </div>

          <div className="about-card">
            <div className="icon-wrapper">
              <i className="fa-solid fa-bolt"></i>
            </div>
            <h3>Real-Time Instant Confirmation</h3>
            <p>
              Reserve prime tables in seconds with real-time seating availability and no waiting lines at your favorite venues.
            </p>
          </div>

          <div className="about-card">
            <div className="icon-wrapper">
              <i className="fa-solid fa-wine-glass"></i>
            </div>
            <h3>Luxurious Ambiance</h3>
            <p>
              Experience handpicked dining spaces designed for romantic date nights, corporate dinners, and celebratory events.
            </p>
          </div>

          <div className="about-card">
            <div className="icon-wrapper">
              <i className="fa-solid fa-medal"></i>
            </div>
            <h3>Verified Diner Guarantee</h3>
            <p>
              Top-rated Italian, Asian, Steakhouse, and Healthy dining choices verified by critics and real food lovers.
            </p>
          </div>
        </div>
      </section>

      {/* MENU SECTION (#menu) */}
      <section className="menu-section" id="menu">
        <div className="section-header">
          <span className="section-badge">Explore Venues</span>
          <h2 className="section-title">Our Partner Restaurants</h2>
          <p className="section-subtitle">
            Discover top-rated dining spots, view live table availability, and book directly.
          </p>
        </div>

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
                <div className="menu-card-image-wrap">
                  <img
                    src={item.image || '/royalSpice.png'}
                    alt={item.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/royalSpice.png';
                    }}
                  />
                  <span className="card-badge-rating">
                    <i className="fa-solid fa-star"></i> {item.rating || '4.8'}
                  </span>
                  <span className="card-badge-cuisine">{item.cuisine}</span>
                </div>
                <div className="menu-card-info">
                  <div className="menu-card-header">
                    <h3>{item.name}</h3>
                  </div>
                  <p className="menu-cuisine-tag">
                    <i className="fa-solid fa-location-dot"></i> {item.location}
                  </p>
                  <p className="card-desc">{item.description}</p>
                  <button
                    type="button"
                    className="card-book-btn"
                    onClick={() => {
                      setSelectedVenue(item);
                      setLocation(item.location || '');
                      setMeal('Dinner');
                      scrollToSection('home', 'Home');
                    }}
                  >
                    <i className="fa-solid fa-calendar-check"></i> Book Table at {item.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="menu-grid">
            <div className="menu-card empty-card-msg">
              <i className="fa-solid fa-utensils"></i>
              <p>No restaurants matched this cuisine filter yet.</p>
            </div>
          </div>
        )}
      </section>

      {/* REVIEWS SECTION (#reviews) */}
      <section className="reviews-section" id="reviews">
        <div className="section-header">
          <span className="section-badge">Guest Experiences</span>
          <h2 className="section-title">What Our Diners Say</h2>
          <p className="section-subtitle">Real experiences from guests who reserved their tables with Fork & Seat</p>
        </div>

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
              "Booking a table at Royal Spice through Fork & Seat was completely effortless. The window table was reserved as soon as we walked in!"
            </p>
            <div className="review-user">
              <div className="avatar">SM</div>
              <div className="user-info">
                <h4>Sarah Miller</h4>
                <span><i className="fa-solid fa-circle-check"></i> Verified Diner • New York</span>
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
              "Italian Villa was packed on a Friday night, but our reservation saved us over an hour of waiting. Smooth and brilliant service!"
            </p>
            <div className="review-user">
              <div className="avatar">DK</div>
              <div className="user-info">
                <h4>David Kumar</h4>
                <span><i className="fa-solid fa-circle-check"></i> Verified Diner • California</span>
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
              "The best dining reservation platform I've used. Sleek interface, instant confirmation email, and fantastic venue selections!"
            </p>
            <div className="review-user">
              <div className="avatar">ER</div>
              <div className="user-info">
                <h4>Emily Roberts</h4>
                <span><i className="fa-solid fa-circle-check"></i> Verified Diner • Chicago</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT US SECTION (#contact) */}
      <section className="contact-section" id="contact">
        <div className="section-header">
          <span className="section-badge">Get In Touch</span>
          <h2 className="section-title">Fork & Seat Concierge</h2>
          <p className="section-subtitle">
            Need help with a special reservation or corporate event? Our concierge team is here 24/7.
          </p>
        </div>

        <div className="contact-container">
          <div className="contact-info">
            <h3>Concierge Assistance</h3>
            <p className="contact-intro">Feel free to reach out to us for custom dining requests, private bookings, or support.</p>
            
            <div className="contact-item">
              <div className="contact-icon"><i className="fa-solid fa-location-dot"></i></div>
              <div>
                <strong>Headquarters:</strong>
                <div>123 Gourmet Ave, New York, NY 10001</div>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon"><i className="fa-solid fa-phone"></i></div>
              <div>
                <strong>Phone Concierge:</strong>
                <div>+1 (555) 234-5678</div>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon"><i className="fa-solid fa-envelope"></i></div>
              <div>
                <strong>Email Support:</strong>
                <div>support@forkandseat.com</div>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon"><i className="fa-solid fa-clock"></i></div>
              <div>
                <strong>Operating Hours:</strong>
                <div>Mon - Sun: 10:00 AM - 11:00 PM EST</div>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleContactSubmit}>
            <h3>Send Us A Message</h3>

            <div className="input-group">
              <label>Your Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Your Email</label>
              <input
                type="email"
                placeholder="Enter your email address"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Your Message</label>
              <textarea
                rows="4"
                placeholder="Describe your inquiry or special dining request..."
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                required
              ></textarea>
            </div>

            <button type="submit" className="btn-send-message">
              <i className="fa-solid fa-paper-plane"></i> Send Message
            </button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-logo">
              <img src="/logo.png" alt="Fork & Seat Logo" />
              <span>Fork & Seat</span>
            </div>
            <p>
              Your premier platform for discovering top restaurants and reserving tables instantly.
            </p>
          </div>

          <div className="footer-links-col">
            <h4>Quick Navigation</h4>
            <ul>
              <li><a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home', 'Home'); }}>Home</a></li>
              <li><a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about', 'About Us'); }}>About Us</a></li>
              <li><a href="#menu" onClick={(e) => { e.preventDefault(); scrollToSection('menu', 'Menu'); }}>Restaurants</a></li>
              <li><a href="#reviews" onClick={(e) => { e.preventDefault(); scrollToSection('reviews', 'Reviews'); }}>Reviews</a></li>
            </ul>
          </div>

          <div className="footer-newsletter">
            <h4>Stay Connected</h4>
            <p>Subscribe to receive exclusive dining offers and restaurant updates.</p>
            <div className="newsletter-box">
              <input type="email" placeholder="Enter your email" />
              <button type="button">Subscribe</button>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Fork & Seat. All Rights Reserved.</p>
          <div className="footer-socials">
            <a href="#" onClick={(e) => e.preventDefault()} aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
            <a href="#" onClick={(e) => e.preventDefault()} aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
            <a href="#" onClick={(e) => e.preventDefault()} aria-label="Twitter"><i className="fa-brands fa-twitter"></i></a>
            <a href="#" onClick={(e) => e.preventDefault()} aria-label="LinkedIn"><i className="fa-brands fa-linkedin-in"></i></a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ReservationPage;
