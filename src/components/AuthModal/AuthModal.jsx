import React, { useState } from 'react';
import { loginUser, registerUser } from '../../utils/authService';
import './AuthModal.css';

const AuthModal = ({ isOpen, onClose }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignUp) {
        await registerUser(email, password);
        alert('Account successfully created & logged in!');
      } else {
        await loginUser(email, password);
        alert('Logged in successfully!');
      }
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-modal-overlay">
      <div className="auth-modal-box">
        <button onClick={onClose} className="auth-modal-close">
          ✕
        </button>

        <h2 className="auth-modal-title">
          {isSignUp ? 'Create OmniStore Account' : 'Login to OmniStore'}
        </h2>

        {error && <div className="auth-modal-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-form-group">
            <label className="auth-label">Email</label>
            <input
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="auth-input"
              required
            />
          </div>

          <div className="auth-form-group password-group">
            <label className="auth-label">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input"
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            {isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <p className="auth-switch-text">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <span
            onClick={() => setIsSignUp(!isSignUp)}
            className="auth-switch-link"
          >
            {isSignUp ? 'Login here' : 'Sign up'}
          </span>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;