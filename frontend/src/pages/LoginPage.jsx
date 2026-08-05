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
        if (data.user) {
          localStorage.setItem('currentUser', JSON.stringify(data.user));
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
      <header>
        <img src="/logo.png" className="logo" alt="Fork & Seat Logo" />
      </header>

      <div className="container">
        <h1>Log In</h1>

        <form id="loginForm" onSubmit={handleSubmit}>
          <label htmlFor="email">Username or Email Address</label>
          <input
            type="text"
            id="email"
            placeholder="Enter username or email"
            value={usernameOrEmail}
            onChange={(e) => setUsernameOrEmail(e.target.value)}
          />

          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="forgot">
            <a href="#" onClick={(e) => { e.preventDefault(); alert('Please contact support to reset password.'); }}>
              Forgot Password?
            </a>
          </div>

          <button type="submit">Log In</button>
        </form>

        <p>
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
