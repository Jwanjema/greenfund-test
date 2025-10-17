import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { authService } from '../api/auth';
import Icon from '../components/Icon';

const Register = ({ setIsAuthenticated }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirm: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (formData.password !== formData.password_confirm) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    
    try {
      await authService.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
      
      // Login after successful registration
      await authService.login(formData.email, formData.password);
      setIsAuthenticated(true);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__background">
        <div className="auth-page__shape auth-page__shape--1"></div>
        <div className="auth-page__shape auth-page__shape--2"></div>
        <div className="auth-page__shape auth-page__shape--3"></div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          className="auth-card"
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="auth-card__logo">
            <motion.div
              initial={{ scale: 0.5, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Icon name="eco" className="auth-card__logo-icon" />
            </motion.div>
            <motion.h1 
              className="auth-card__title"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              Create your account
            </motion.h1>
            <motion.p 
              className="auth-card__subtitle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              Join GreenFund and start climate-smart farming
            </motion.p>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                className="auth-card__error"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                role="alert"
              >
                <Icon name="error_outline" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name" className="form-label">Full Name</label>
              <div className="form-input-group">
                <Icon name="person" className="form-input-icon" />
                <input 
                  id="name" 
                  name="name" 
                  type="text" 
                  autoComplete="name" 
                  required 
                  className="form-input form-input--with-icon" 
                  placeholder="John Doe" 
                  value={formData.name} 
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">Email address</label>
              <div className="form-input-group">
                <Icon name="mail" className="form-input-icon" />
                <input 
                  id="email" 
                  name="email" 
                  type="email" 
                  autoComplete="email" 
                  required 
                  className="form-input form-input--with-icon" 
                  placeholder="you@example.com" 
                  value={formData.email} 
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="form-input-group">
                <Icon name="lock" className="form-input-icon" />
                <input 
                  id="password" 
                  name="password" 
                  type="password" 
                  autoComplete="new-password" 
                  required 
                  className="form-input form-input--with-icon" 
                  placeholder="••••••••" 
                  value={formData.password} 
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password_confirm" className="form-label">Confirm Password</label>
              <div className="form-input-group">
                <Icon name="lock" className="form-input-icon" />
                <input 
                  id="password_confirm" 
                  name="password_confirm" 
                  type="password" 
                  autoComplete="new-password" 
                  required 
                  className="form-input form-input--with-icon" 
                  placeholder="••••••••" 
                  value={formData.password_confirm} 
                  onChange={handleChange}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="auth-submit"
            >
              {loading ? (
                <span className="auth-submit__loading">
                  <span className="auth-submit__spinner"></span>
                  Creating account...
                </span>
              ) : (
                <span className="auth-submit__content">
                  <Icon name="person_add" />
                  Create Account
                </span>
              )}
            </button>
          </form>

          <div className="auth-card__footer">
            <p className="auth-card__footer-text">
              Already have an account?{' '}
              <Link to="/login" className="auth-card__footer-link">
                Sign in instead
                <Icon name="arrow_forward" />
              </Link>
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Register;