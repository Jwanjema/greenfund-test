import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Icon from '../components/Icon';



const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile'); // profile, notifications, security, preferences
  const [savingChanges, setSavingChanges] = useState(false);

  // Theme handling removed — dark mode deferred

  const handleSaveChanges = () => {
    setSavingChanges(true);
    // Simulate API call
    setTimeout(() => {
      setSavingChanges(false);
    }, 1500);
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <motion.div 
          className="settings-page"
          initial="initial"
          animate="animate"
          exit="exit"
          variants={fadeInUp}
          transition={{ duration: 0.4 }}
        >
          <header className="settings-header">
            <div>
              <motion.h1 
                variants={fadeInUp} 
                transition={{ delay: 0.1 }}
                className="settings-title"
              >
                Account Settings
              </motion.h1>
              <motion.p 
                variants={fadeInUp}
                transition={{ delay: 0.2 }}
                className="settings-subtitle"
              >
                Manage your account preferences and settings
              </motion.p>
            </div>
          </header>

          <div className="settings-content">
            <motion.div 
              className="settings-sidebar"
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
            >
              <nav className="settings-nav">
                <button 
                  className={`settings-nav__item${activeTab === 'profile' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('profile')}
                >
                  <Icon name="person" />
                  Profile
                </button>
                <button 
                  className={`settings-nav__item${activeTab === 'notifications' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('notifications')}
                >
                  <Icon name="notifications" />
                  Notifications
                </button>
                <button 
                  className={`settings-nav__item${activeTab === 'security' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('security')}
                >
                  <Icon name="security" />
                  Security
                </button>
                <button 
                  className={`settings-nav__item${activeTab === 'preferences' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('preferences')}
                >
                  <Icon name="tune" />
                  Preferences
                </button>
              </nav>

              <div className="settings-help">
                <Icon name="help" className="settings-help__icon" />
                <div className="settings-help__content">
                  <h3>Need Help?</h3>
                  <p>Contact our support team for assistance</p>
                  <button className="btn btn--secondary btn--block">
                    <Icon name="support_agent" />
                    Contact Support
                  </button>
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="settings-main"
              variants={fadeInUp}
              transition={{ delay: 0.4 }}
            >
              {activeTab === 'profile' && (
                <div className="settings-section">
                  <div className="settings-section__header">
                    <h2 className="settings-section__title">Profile Information</h2>
                    <p className="settings-section__description">
                      Update your profile details and public information
                    </p>
                  </div>

                  <div className="settings-form">
                    <div className="settings-avatar">
                      <div className="settings-avatar__preview">
                        <Icon name="person" className="settings-avatar__icon" />
                      </div>
                      <div className="settings-avatar__actions">
                        <button className="btn btn--secondary">
                          <Icon name="upload" />
                          Upload New Photo
                        </button>
                        <button className="btn btn--secondary">
                          <Icon name="delete" />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="fullName">Full Name</label>
                      <input 
                        type="text" 
                        id="fullName" 
                        placeholder="Your full name"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input 
                        type="email" 
                        id="email" 
                        placeholder="Your email address"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone">Phone Number</label>
                      <input 
                        type="tel" 
                        id="phone" 
                        placeholder="Your phone number"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="bio">Bio</label>
                      <textarea 
                        id="bio" 
                        rows="4"
                        placeholder="Tell us about yourself"
                      ></textarea>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="settings-section">
                  <div className="settings-section__header">
                    <h2 className="settings-section__title">Notification Preferences</h2>
                    <p className="settings-section__description">
                      Choose how and when you want to be notified
                    </p>
                  </div>

                  <div className="settings-notifications">
                    <div className="settings-notification-item">
                      <div className="settings-notification-item__info">
                        <h3>Email Notifications</h3>
                        <p>Receive updates and alerts via email</p>
                      </div>
                      <label className="switch">
                        <input type="checkbox" defaultChecked />
                        <span className="slider"></span>
                      </label>
                    </div>

                    <div className="settings-notification-item">
                      <div className="settings-notification-item__info">
                        <h3>Push Notifications</h3>
                        <p>Get instant notifications in your browser</p>
                      </div>
                      <label className="switch">
                        <input type="checkbox" />
                        <span className="slider"></span>
                      </label>
                    </div>

                    <div className="settings-notification-item">
                      <div className="settings-notification-item__info">
                        <h3>Activity Summaries</h3>
                        <p>Weekly digest of your farm activities</p>
                      </div>
                      <label className="switch">
                        <input type="checkbox" defaultChecked />
                        <span className="slider"></span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="settings-section">
                  <div className="settings-section__header">
                    <h2 className="settings-section__title">Security Settings</h2>
                    <p className="settings-section__description">
                      Manage your password and account security
                    </p>
                  </div>

                  <div className="settings-security">
                    <div className="form-group">
                      <label htmlFor="currentPassword">Current Password</label>
                      <input 
                        type="password" 
                        id="currentPassword" 
                        placeholder="Enter current password"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="newPassword">New Password</label>
                      <input 
                        type="password" 
                        id="newPassword" 
                        placeholder="Enter new password"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="confirmPassword">Confirm New Password</label>
                      <input 
                        type="password" 
                        id="confirmPassword" 
                        placeholder="Confirm new password"
                      />
                    </div>

                    <div className="settings-security__mfa">
                      <div className="settings-security__mfa-info">
                        <h3>Two-Factor Authentication</h3>
                        <p>Add an extra layer of security to your account</p>
                      </div>
                      <button className="btn btn--secondary">
                        <Icon name="security" />
                        Enable 2FA
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'preferences' && (
                <div className="settings-section">
                  <div className="settings-section__header">
                    <h2 className="settings-section__title">App Preferences</h2>
                    <p className="settings-section__description">
                      Customize your app experience
                    </p>
                  </div>

                  <div className="settings-preferences">

                    <div className="settings-preferences__item">
                      <div className="settings-preferences__info">
                        <h3>Dark Mode</h3>
                        <p>Switch between light and dark theme</p>
                      </div>
                      <label className="switch">
                        <input type="checkbox" />
                        <span className="slider"></span>
                      </label>
                    </div>

                    <div className="form-group">
                      <label htmlFor="language">Language</label>
                      <select id="language" defaultValue="en">
                        <option value="en">English</option>
                        <option value="es">Español</option>
                        <option value="fr">Français</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="timezone">Timezone</label>
                      <select id="timezone" defaultValue="UTC">
                        <option value="UTC">UTC (Coordinated Universal Time)</option>
                        <option value="EST">EST (Eastern Standard Time)</option>
                        <option value="PST">PST (Pacific Standard Time)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="settings-footer">
                <button 
                  className="btn btn--secondary"
                  onClick={() => setActiveTab('profile')}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn--primary"
                  onClick={handleSaveChanges}
                  disabled={savingChanges}
                >
                  {savingChanges ? (
                    <>
                      <Icon name="hourglass_empty" className="spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Icon name="save" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Settings;