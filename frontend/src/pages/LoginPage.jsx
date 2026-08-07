import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/login.css';

const LoginPage = () => {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!usernameOrEmail || !password) {
      alert('Please enter username/email and password');
      return;
    }

    try {
      const response = await fetch('/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: usernameOrEmail,
          email: usernameOrEmail,
          password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message || 'Login successful!');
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
        navigate('/dashboard');
      } else {
        const errorText = await response.text();
        alert(errorText || 'Invalid credentials');
      }
    } catch (error) {
      console.error(error);
      alert('Something went wrong during login');
    }
  };

  return (
    <div className="login-page-body">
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

      {/* LOGIN CONTAINER */}
      <div className="login-wrapper">
        <div className="login-card glass-card">
          <div className="card-header-icon">
            <i className="fa-solid fa-lock"></i>
          </div>
          <h1>Welcome Back</h1>
          <p className="card-subtitle">Log in to manage your dining reservations</p>

          <form id="loginForm" onSubmit={handleSubmit}>
            <div className="input-field-group">
              <label htmlFor="email">
                <i className="fa-solid fa-user"></i> Username or Email
              </label>
              <input
                type="text"
                id="email"
                placeholder="Enter username or email address"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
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
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="forgot">
              <a href="#" onClick={(e) => { e.preventDefault(); alert('Please contact support to reset password.'); }}>
                Forgot Password?
              </a>
            </div>

            <button type="submit" className="btn-auth-submit">
              <i className="fa-solid fa-right-to-bracket"></i> Log In
            </button>
          </form>

          <p className="auth-footer-text">
            Don't have an account? <Link to="/signup">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
