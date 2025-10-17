import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from '../api/axios';
import QuickStatCard from '../components/QuickStatCard';
import AIChat from '../components/AIChat';
import ChartEmissions from '../components/ChartEmissions';
import FarmCard from '../components/FarmCard';
import MapView from '../components/MapView';
import BadgeCard from '../components/BadgeCard';
// Navbar and Sidebar are provided by the global App layout
import Icon from '../components/Icon';

const Dashboard = () => {
  const [userName] = useState('Farmer');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [farms, setFarms] = useState([]);
  const [insights, setInsights] = useState([]);
  const [badges, setBadges] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [stats, setStats] = useState({
    totalFarms: 0,
    weeklyEmissions: 0,
    emissionChange: -4,
    aiSuggestions: 0,
    badgesEarned: 0,
  });

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await axios.get('/dashboard');
        setFarms(data?.farms || []);
        setInsights(data?.insights || []);
        setBadges(data?.badges || []);
        setRecentActivities(data?.recentActivities || []);
        setStats({
          totalFarms: data?.farms?.length || 0,
          weeklyEmissions: data?.weeklyEmission || 0,
          emissionChange: -4,
          aiSuggestions: data?.insights?.length || 0,
          badgesEarned: data?.badges?.length || 0,
        });
      } catch (e) {
        console.error('Error loading dashboard:', e);
        setError('Unable to load dashboard data. Using demo data instead.');
        
        // Fallback demo data
        const demoFarms = [
          { 
            id: 1, 
            name: 'Green Valley Farm', 
            location: 'Nairobi, Kenya',
            status: 'active',
            lastUpdate: '2025-10-15T10:30:00Z',
          },
          { 
            id: 2, 
            name: 'Sunrise Plantation', 
            location: 'Mombasa, Kenya',
            status: 'active',
            lastUpdate: '2025-10-14T15:45:00Z',
          },
        ];
        const demoInsights = [
          { 
            id: 1, 
            title: 'Nitrogen optimization', 
            description: 'Reduce N overuse by 15% to lower emissions.',
            priority: 'high',
            category: 'optimization',
          },
        ];
        const demoBadges = [
          { 
            id: 1, 
            name: 'Soil Steward',
            description: 'Maintained optimal soil health for 3 months',
            icon: 'eco',
            earnedDate: '2025-09-01T00:00:00Z',
          },
        ];
        setFarms(demoFarms);
        setInsights(demoInsights);
        setBadges(demoBadges);
        setStats({
          totalFarms: demoFarms.length,
          weeklyEmissions: 123,
          emissionChange: -4,
          aiSuggestions: demoInsights.length,
          badgesEarned: demoBadges.length,
        });
        setRecentActivities([
          { 
            id: 1, 
            title: 'Soil scan uploaded', 
            description: 'Uploaded new soil scan results for Green Valley Farm', 
            date: new Date().toISOString(),
            type: 'scan',
            farmId: 1,
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const renderLoadingState = () => (
    <div className="dashboard-loading">
      <div className="dashboard-loading__spinner"></div>
      <p>Loading your dashboard...</p>
    </div>
  );

  const renderErrorState = () => (
    <div className="dashboard-error">
      <Icon name="error_outline" className="dashboard-error__icon" />
      <h2>Oops! Something went wrong</h2>
      <p>{error}</p>
      <button 
        className="btn btn--primary" 
        onClick={() => window.location.reload()}
      >
        Try Again
      </button>
    </div>
  );

  return (
    <div className="page-container">
        <AnimatePresence mode="wait">
          {isLoading ? (
            renderLoadingState()
          ) : error ? (
            renderErrorState()
          ) : (
            <motion.div
              className="dashboard"
              initial="initial"
              animate="animate"
              exit="exit"
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
            >
              <header className="dashboard__header">
                <div>
                  <motion.h1 
                    variants={fadeInUp} 
                    transition={{ delay: 0.1 }}
                  >
                    Welcome, {userName}!
                  </motion.h1>
                  <motion.p 
                    className="dashboard__subtitle"
                    variants={fadeInUp}
                    transition={{ delay: 0.2 }}
                  >
                    Here is your climate-smart farming dashboard.
                  </motion.p>
                </div>
                <Link to="/farms/new" className="btn btn--primary">
                  <Icon name="add" />
                  Add New Farm
                </Link>
              </header>

              <motion.div 
                className="stats-grid"
                variants={fadeInUp}
                transition={{ delay: 0.3 }}
              >
                <QuickStatCard
                  title="Total Farms"
                  value={stats.totalFarms}
                  icon="terrain"
                />
                <QuickStatCard
                  title="Weekly Emission"
                  value={`${stats.weeklyEmissions} kg CO₂`}
                  icon="co2"
                  change={`${stats.emissionChange}%`}
                  isPositive={stats.emissionChange < 0}
                />
                <QuickStatCard
                  title="AI Suggestions"
                  value={stats.aiSuggestions}
                  icon="lightbulb"
                />
                <QuickStatCard
                  title="Badges Earned"
                  value={stats.badgesEarned}
                  icon="emoji_events"
                />
              </motion.div>

              <div className="dashboard-grid">
                <motion.div 
                  className="chart-container"
                  variants={fadeInUp}
                  transition={{ delay: 0.4 }}
                >
                  <div className="chart-container__header">
                    <h2 className="chart-container__title">Emissions Overview</h2>
                    <div className="chart-container__actions">
                      <button className="btn btn--secondary btn--icon">
                        <Icon name="download" />
                        Export
                      </button>
                    </div>
                  </div>
                  <ChartEmissions />
                </motion.div>

                <motion.div 
                  className="farm-list"
                  variants={fadeInUp}
                  transition={{ delay: 0.5 }}
                >
                  <div className="farm-list__header">
                    <h2 className="farm-list__title">Your Farms</h2>
                    <Link to="/farms" className="btn btn--secondary btn--icon">
                      <Icon name="visibility" />
                      View All
                    </Link>
                  </div>
                  {farms.length === 0 ? (
                    <div className="farm-list__empty">
                      <Icon name="agriculture" className="farm-list__empty-icon" />
                      <p>No farms added yet</p>
                      <Link to="/farms/new" className="btn btn--primary">
                        Add Your First Farm
                      </Link>
                    </div>
                  ) : (
                    <table className="farm-list__table">
                      <thead>
                        <tr>
                          <th>Farm Name</th>
                          <th>Location</th>
                          <th>Status</th>
                          <th>Last Update</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {farms.map((farm) => (
                          <tr key={farm.id}>
                            <td>
                              <div className="farm-list__name">
                                <Icon name="agriculture" />
                                {farm.name}
                              </div>
                            </td>
                            <td>{farm.location}</td>
                            <td>
                              <span className={`status-badge status-badge--${farm.status}`}>
                                {farm.status}
                              </span>
                            </td>
                            <td>
                              <time dateTime={farm.lastUpdate}>
                                {new Date(farm.lastUpdate).toLocaleDateString()}
                              </time>
                            </td>
                            <td>
                              <div className="farm-list__actions">
                                <Link 
                                  to={`/farms/${farm.id}`}
                                  className="btn btn--secondary btn--icon"
                                >
                                  <Icon name="visibility" />
                                  View
                                </Link>
                                <button className="btn btn--secondary btn--icon">
                                  <Icon name="more_vert" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </motion.div>

                {insights.length > 0 && (
                  <motion.div 
                    className="insights-list"
                    variants={fadeInUp}
                    transition={{ delay: 0.6 }}
                  >
                    <div className="insights-list__header">
                      <h2 className="insights-list__title">
                        <Icon name="tips_and_updates" />
                        AI Insights
                      </h2>
                    </div>
                    <div className="insights-list__content">
                      {insights.map((insight) => (
                        <div key={insight.id} className="insight-card">
                          <div className="insight-card__icon">
                            <Icon name={
                              insight.priority === 'high' 
                                ? 'priority_high' 
                                : 'lightbulb'
                            } />
                          </div>
                          <div className="insight-card__content">
                            <h3>{insight.title}</h3>
                            <p>{insight.description}</p>
                          </div>
                          <button className="btn btn--secondary btn--icon">
                            <Icon name="arrow_forward" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
    </div>
  );
};

export default Dashboard;