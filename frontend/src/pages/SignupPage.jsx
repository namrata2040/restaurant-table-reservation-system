import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/signup.css';

const SignupPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { username, name, email, phone, password, confirmPassword, role } = formData;

    if (!username || !name || !email || !phone || !password || !confirmPassword) {
      alert('Please fill all fields');
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    const user = { username, name, email, phone, password, role };

    try {
      const response = await fetch('/users/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user),
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message || 'Signup successful!');
        if (data.token) {
          localStorage.setItem('authToken', data.token);
        }
        if (data.user) {
          localStorage.setItem('currentUser', JSON.stringify(data.user));
          if (data.user.role === 'admin') {
            navigate('/admin');
            return;
          }
        }
        navigate('/login');
      } else {
        const errorMsg = await response.text();
        alert(errorMsg || 'Signup failed');
      }
    } catch (error) {
      console.error(error);
      alert('Something went wrong!');
    }
  };

  return (
    <div className="signup-page-body">
      {/* HEADER NAV */}
      <header className="glass-header">
        <div className="header-nav">
          <Link to="/" className="logo">
            <img src="/logo.png" alt="Fork & Seat Logo" />
            <span className="logo-text">Fork & Seat</span>
          </Link>
          <Link to="/" className="btn-back-home">
            <i className="fa-solid fa-house"></i> Home
          </Link>
        </div>
      </header>

      {/* SIGNUP CONTAINER */}
      <div className="signup-wrapper">
        <div className="signup-card glass-card">
          <div className="card-header-icon">
            <i className="fa-solid fa-user-plus"></i>
          </div>
          <h1>Create Account</h1>
          <p className="card-subtitle">Join Fork & Seat to book tables instantly</p>

          <form id="signupForm" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="input-field-group">
                <label htmlFor="username">
                  <i className="fa-solid fa-at"></i> Username
                </label>
                <input
                  type="text"
                  id="username"
                  placeholder="Choose username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-field-group">
                <label htmlFor="name">
                  <i className="fa-solid fa-user"></i> Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-field-group">
                <label htmlFor="email">
                  <i className="fa-solid fa-envelope"></i> Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-field-group">
                <label htmlFor="phone">
                  <i className="fa-solid fa-phone"></i> Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-field-group">
                <label htmlFor="password">
                  <i className="fa-solid fa-key"></i> Password
                </label>
                <input
                  type="password"
                  id="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-field-group">
                <label htmlFor="confirmPassword">
                  <i className="fa-solid fa-shield-halved"></i> Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-auth-submit">
              <i className="fa-solid fa-user-check"></i> Sign Up
            </button>
          </form>

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
