import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Icon from './Icon';

const Navbar = ({ showSearch = false }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const userMenuRef = useRef(null);
  const notificationsRef = useRef(null);

  // Placeholder data
  const user = {
    name: 'Alex Thompson',
    avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
    email: 'alex.t@example.com'
  };

  const notifications = [
    { id: 1, type: 'success', message: 'Farm carbon report ready', time: '5m ago' },
    { id: 2, type: 'info', message: 'New soil scan available', time: '1h ago' },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    // TODO: Implement search functionality
  };

  return (
    <motion.header 
      className="navbar"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {showSearch && (
        <div className="navbar__search">
          <div className="navbar__search-wrapper">
            <Icon name="search" className="navbar__search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search farms, activities, or insights..."
              className="navbar__search-input"
            />
            {searchQuery && (
              <button 
                className="navbar__search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <Icon name="close" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="navbar__actions">
        {/* Quick Actions */}
        <motion.button 
          className="navbar__action-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Icon name="add_circle" />
          <span>New Scan</span>
        </motion.button>

        {/* Notifications */}
        <div className="navbar__notifications" ref={notificationsRef}>
          <motion.button
            className="navbar__notifications-trigger"
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            aria-expanded={isNotificationsOpen}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Icon name="notifications" className="navbar__notifications-icon" />
            {notifications.length > 0 && (
              <motion.span 
                className="navbar__notifications-badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 25 }}
              >
                {notifications.length}
              </motion.span>
            )}
          </motion.button>
          
          {isNotificationsOpen && (
            <motion.div 
              className="navbar__notifications-dropdown"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="navbar__dropdown-header">
                <h3 className="navbar__dropdown-title">Notifications</h3>
                <button className="navbar__dropdown-action">Mark all as read</button>
              </div>
              <div className="navbar__notifications-list">
                {notifications.map(notification => (
                  <motion.div 
                    key={notification.id} 
                    className="navbar__notification-item"
                    whileHover={{ backgroundColor: 'var(--gray-50)' }}
                  >
                    <div className={`navbar__notification-icon navbar__notification-icon--${notification.type}`}>
                      <Icon name={notification.type === 'success' ? 'check_circle' : 'info'} />
                    </div>
                    <div className="navbar__notification-content">
                      <p className="navbar__notification-message">{notification.message}</p>
                      <span className="navbar__notification-time">{notification.time}</span>
                    </div>
                    <button className="navbar__notification-action">
                      <Icon name="more_vert" />
                    </button>
                  </motion.div>
                ))}
              </div>
              <div className="navbar__dropdown-footer">
                <Link to="/notifications" className="navbar__dropdown-link">
                  View all notifications
                  <Icon name="arrow_forward" />
                </Link>
              </div>
            </motion.div>
          )}
        </div>

        {/* User Profile */}
        <div className="navbar__user-profile" ref={userMenuRef}>
          <motion.button
            className="navbar__user-trigger"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            aria-expanded={isUserMenuOpen}
            whileHover={{ backgroundColor: 'var(--gray-100)' }}
          >
            <div className="navbar__user-avatar-wrapper">
              <img
                src={user.avatar}
                alt="User avatar"
                className="navbar__user-avatar"
              />
              <span className="navbar__user-status" />
            </div>
            <span className="navbar__user-name">{user.name}</span>
            <motion.div
              animate={{ rotate: isUserMenuOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <Icon name="expand_more" className="navbar__user-icon" />
            </motion.div>
          </motion.button>

          {isUserMenuOpen && (
            <motion.div 
              className="navbar__user-dropdown"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="navbar__user-header">
                <div className="navbar__user-avatar-large">
                  <img src={user.avatar} alt="" />
                </div>
                <div className="navbar__user-info">
                  <h4 className="navbar__user-name">{user.name}</h4>
                  <p className="navbar__user-email">{user.email}</p>
                  <span className="navbar__user-plan">Pro Plan</span>
                </div>
              </div>
              
              <div className="navbar__user-menu">
                <Link to="/profile" className="navbar__menu-item">
                  <Icon name="person" />
                  <div>
                    <span>Profile</span>
                    <span className="navbar__menu-item-description">Manage your account</span>
                  </div>
                </Link>
                <Link to="/settings" className="navbar__menu-item">
                  <Icon name="settings" />
                  <div>
                    <span>Settings</span>
                    <span className="navbar__menu-item-description">Preferences & security</span>
                  </div>
                </Link>
                <Link to="/help" className="navbar__menu-item">
                  <Icon name="help" />
                  <div>
                    <span>Help & Support</span>
                    <span className="navbar__menu-item-description">FAQs & documentation</span>
                  </div>
                </Link>
                <motion.button 
                  className="navbar__menu-item navbar__menu-item--danger"
                  whileHover={{ backgroundColor: 'var(--danger-50)' }}
                >
                  <Icon name="logout" />
                  <div>
                    <span>Sign out</span>
                    <span className="navbar__menu-item-description">End your session</span>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.header>
  );
};

export default Navbar;