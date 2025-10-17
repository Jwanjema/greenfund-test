import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from './Icon';
import { useState } from 'react';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuSections = [
    {
      title: 'Overview',
      items: [
        { path: '/', label: 'Dashboard', icon: 'dashboard', badge: null },
        { path: '/farms', label: 'Farms', icon: 'terrain', badge: '12' },
      ]
    },
    {
      title: 'Analysis',
      items: [
        { path: '/soil-scan', label: 'Soil Scan', icon: 'science', badge: 'New' },
        { path: '/activities', label: 'Activities', icon: 'eco', badge: null },
        { path: '/insights', label: 'Insights', icon: 'insights', badge: '3' },
      ]
    },
    {
      title: 'Community',
      items: [
        { path: '/badges', label: 'Badges', icon: 'emoji_events', badge: null },
        { path: '/credits', label: 'Credits', icon: 'savings', badge: null },
        { path: '/forum', label: 'Forum', icon: 'forum', badge: '5' },
      ]
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="sidebar"
    >
      <motion.div 
        className="sidebar__header"
        animate={{ justifyContent: isCollapsed ? 'center' : 'space-between' }}
      >
        <div className="sidebar__logo">
          <motion.div 
            className="sidebar__logo-icon"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Icon name="eco" />
          </motion.div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="sidebar__logo-text"
              >
                GreenFund
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <motion.button
          className="sidebar__collapse-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
          whileHover={{ backgroundColor: 'var(--gray-100)' }}
          whileTap={{ scale: 0.9 }}
          animate={{ rotate: isCollapsed ? 180 : 0 }}
        >
          <Icon name="chevron_left" />
        </motion.button>
      </motion.div>

      <nav className="sidebar__nav">
        {menuSections.map((section, index) => (
          <div key={section.title} className="sidebar__section">
            <AnimatePresence>
              {!isCollapsed && (
                <motion.h2
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="sidebar__section-title"
                >
                  {section.title}
                </motion.h2>
              )}
            </AnimatePresence>
            <ul className="sidebar__nav-list">
              {section.items.map((item) => (
                <motion.li 
                  key={item.path}
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.2 }}
                >
                  <Link
                    to={item.path}
                    className={`sidebar__nav-link ${
                      location.pathname === item.path ? 'active' : ''
                    }`}
                  >
                    <motion.div 
                      className="sidebar__nav-icon-wrapper"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Icon name={item.icon} className="sidebar__nav-icon" />
                    </motion.div>
                    <AnimatePresence>
                      {!isCollapsed && (
                        <motion.span
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="sidebar__nav-label"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {item.badge && (
                      <motion.span 
                        className={`sidebar__nav-badge ${
                          item.badge === 'New' ? 'sidebar__nav-badge--new' : ''
                        }`}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 25 }}
                      >
                        {item.badge}
                      </motion.span>
                    )}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <motion.div 
        className="sidebar__footer"
        animate={{ 
          paddingLeft: isCollapsed ? '0.75rem' : '1.5rem',
          paddingRight: isCollapsed ? '0.75rem' : '1.5rem',
          justifyContent: isCollapsed ? 'center' : 'flex-start'
        }}
      >
        <Link to="/settings" className="sidebar__footer-link">
          <motion.div 
            className="sidebar__footer-icon"
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.2 }}
          >
            <Icon name="settings" />
          </motion.div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                Settings
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </motion.div>
    </motion.aside>
  );
};

export default Sidebar;