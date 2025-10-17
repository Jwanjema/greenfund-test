import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ChartEmissions from '../components/ChartEmissions';
import QuickStatCard from '../components/QuickStatCard';
import Icon from '../components/Icon';
import '../styles/Activities.css';

const Activities = () => {
  const [timeframe, setTimeframe] = useState('monthly');

  const recent = useMemo(() => ([
    { id: 1, category: 'Soil Scan', description: 'Top soil pH assessed', amount: '-', emission: 2.4, date: '2025-10-02', icon: 'science', color: 'text-green-700' },
    { id: 2, category: 'Irrigation', description: 'Smart irrigation cycle reduced', amount: '1,000 L', emission: 12.1, date: '2025-10-05', icon: 'water_drop', color: 'text-blue-600' },
    { id: 3, category: 'Compost', description: 'Organic compost applied', amount: '150 kg', emission: 8.7, date: '2025-10-07', icon: 'compost', color: 'text-amber-600' },
    { id: 4, category: 'Farm', description: 'New farm added to portfolio', amount: '-', emission: 0.0, date: '2025-10-09', icon: 'agriculture', color: 'text-emerald-600' },
  ]), []);

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  return (
    <div className="page-container">
      <motion.div 
        className="activities-page"
        initial="initial"
        animate="animate"
        exit="exit"
        variants={fadeInUp}
        transition={{ duration: 0.4 }}
      >
          <header className="activities-header">
            <div>
              <motion.h1 
                variants={fadeInUp} 
                transition={{ delay: 0.1 }}
                className="activities-title"
              >
                Activities
              </motion.h1>
              <motion.p 
                className="activities-subtitle"
                variants={fadeInUp}
                transition={{ delay: 0.2 }}
              >
                Track, analyze, and optimize your sustainability actions
              </motion.p>
            </div>
            <motion.button
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
              className="btn btn--primary"
            >
              <Icon name="add" />
              Add Activity
            </motion.button>
          </header>

          <motion.div 
            className="stats-grid"
            variants={fadeInUp}
            transition={{ delay: 0.3 }}
          >
            <QuickStatCard 
              title="Monthly Emissions" 
              value="1,234 kg" 
              icon="co2" 
              change="-12%"
              isPositive={true}
              description="Total CO₂ for October" 
            />
            <QuickStatCard 
              title="Top Category" 
              value="Irrigation" 
              icon="water_drop" 
              description="Highest contributor this month" 
            />
            <QuickStatCard 
              title="New Activities" 
              value={String(recent.length)} 
              icon="event" 
              description="Recorded in the last 7 days" 
            />
          </motion.div>

          <div className="activities-grid">
            <motion.div 
              className="chart-container"
              variants={fadeInUp}
              transition={{ delay: 0.4 }}
            >
              <div className="chart-container__header">
                <h2 className="chart-container__title">Emission Trends</h2>
                <div className="chart-container__actions">
                  <div className="button-group">
                    {['weekly', 'monthly', 'all'].map((tf) => (
                      <button
                        key={tf}
                        onClick={() => setTimeframe(tf)}
                        className={`button-group__btn${timeframe === tf ? ' is-active' : ''}`}
                      >
                        {tf === 'all' ? 'All Time' : tf[0].toUpperCase() + tf.slice(1)}
                      </button>
                    ))}
                  </div>
                  <button className="btn btn--secondary btn--icon">
                    <Icon name="download" />
                    Export
                  </button>
                </div>
              </div>
              <ChartEmissions />
            </motion.div>

            <motion.div 
              className="activities-list"
              variants={fadeInUp}
              transition={{ delay: 0.5 }}
            >
              <div className="activities-list__header">
                <h2 className="activities-list__title">
                  Recent Activity
                  <span className="activities-list__count">({recent.length})</span>
                </h2>
                <div className="activities-list__filters">
                  <div className="activities-list__search">
                    <Icon name="search" className="activities-list__search-icon" />
                    <input
                      type="text"
                      placeholder="Search activities..."
                      className="activities-list__search-input"
                    />
                  </div>
                  <button className="btn btn--secondary btn--icon">
                    <Icon name="filter_list" />
                    Filter
                  </button>
                </div>
              </div>

              {recent.length === 0 ? (
                <div className="activities-list__empty">
                  <Icon name="event_busy" className="activities-list__empty-icon" />
                  <h3>No activities yet</h3>
                  <p>Start tracking your sustainability actions</p>
                  <button className="btn btn--primary">
                    <Icon name="add" />
                    Add Your First Activity
                  </button>
                </div>
              ) : (
                <>
                  <div className="activities-list__table-container">
                    <table className="activities-list__table">
                      <thead>
                        <tr>
                          <th>Category</th>
                          <th>Description</th>
                          <th>Amount</th>
                          <th>Emission</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recent.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <div className="activities-list__category">
                                <Icon name={item.icon} />
                                {item.category}
                              </div>
                            </td>
                            <td>{item.description}</td>
                            <td>{item.amount}</td>
                            <td>
                              <div className="activities-list__emissions">
                                <Icon name="co2" />
                                {item.emission} kg
                              </div>
                            </td>
                            <td>
                              <time dateTime={item.date}>
                                {new Date(item.date).toLocaleDateString()}
                              </time>
                            </td>
                            <td>
                              <div className="activities-list__actions">
                                <button className="btn btn--secondary btn--icon">
                                  <Icon name="edit" />
                                </button>
                                <button className="btn btn--secondary btn--icon">
                                  <Icon name="more_vert" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="activities-list__footer">
                    <button className="btn btn--secondary">
                      Load More Activities
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
      </motion.div>
    </div>
  );
};

export default Activities;