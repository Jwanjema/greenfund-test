import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import BadgeCard from '../components/BadgeCard';
import Icon from '../components/Icon';
import '../styles/Badges.css';

const Badges = () => {
  const badges = useMemo(() => ([
    { 
      id: 1, 
      name: 'Water Saver', 
      icon: 'water_drop', 
      description: 'Reduced water usage by 10%',
      date: '2025-10-01',
      progress: 100,
      level: 'Gold'
    },
    { 
      id: 2, 
      name: 'Carbon Reducer', 
      icon: 'eco', 
      description: 'Reduced carbon footprint by 5%',
      date: '2025-09-15',
      progress: 100,
      level: 'Silver'
    },
    { 
      id: 3, 
      name: 'Soil Guardian', 
      icon: 'yard', 
      description: 'Maintains healthy soil pH levels',
      date: '2025-10-10',
      progress: 75,
      level: 'Bronze'
    },
    { 
      id: 4, 
      name: 'Sunlight Optimizer', 
      icon: 'sunny', 
      description: 'Optimized crop exposure and growth',
      date: '2025-10-05',
      progress: 45,
      level: null
    },
  ]), []);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, completed, in-progress

  const filtered = badges.filter((b) => {
    const matchesQuery = b.name.toLowerCase().includes(query.toLowerCase()) ||
                        b.description.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'all' ||
                         (filter === 'completed' && b.progress === 100) ||
                         (filter === 'in-progress' && b.progress < 100);
    return matchesQuery && matchesFilter;
  });

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  return (
    <div className="page-container">
      <motion.div 
        className="badges-page"
        initial="initial"
        animate="animate"
        exit="exit"
        variants={fadeInUp}
        transition={{ duration: 0.4 }}
      >
          <header className="badges-header">
            <div>
              <motion.h1 
                variants={fadeInUp} 
                transition={{ delay: 0.1 }}
                className="badges-title"
              >
                Badges & Achievements
              </motion.h1>
              <motion.p 
                variants={fadeInUp}
                transition={{ delay: 0.2 }}
                className="badges-subtitle"
              >
                Track your progress in sustainable farming practices
              </motion.p>
            </div>
            <motion.div 
              className="badges-stats"
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
            >
              <div className="badges-stat">
                <div className="badges-stat__value">{badges.filter(b => b.progress === 100).length}</div>
                <div className="badges-stat__label">Earned</div>
              </div>
              <div className="badges-stat">
                <div className="badges-stat__value">{badges.filter(b => b.progress < 100).length}</div>
                <div className="badges-stat__label">In Progress</div>
              </div>
            </motion.div>
          </header>

          <motion.div 
            className="badges-filters"
            variants={fadeInUp}
            transition={{ delay: 0.4 }}
          >
            <div className="badges-search">
              <Icon name="search" className="badges-search__icon" />
              <input 
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search badges..."
                className="badges-search__input"
              />
            </div>
            <div className="badges-filter">
              <button 
                className={`btn btn--secondary${filter === 'all' ? ' is-active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button 
                className={`btn btn--secondary${filter === 'completed' ? ' is-active' : ''}`}
                onClick={() => setFilter('completed')}
              >
                Completed
              </button>
              <button 
                className={`btn btn--secondary${filter === 'in-progress' ? ' is-active' : ''}`}
                onClick={() => setFilter('in-progress')}
              >
                In Progress
              </button>
            </div>
          </motion.div>

          <motion.div 
            className="badges-grid"
            variants={fadeInUp}
            transition={{ delay: 0.5 }}
          >
            {filtered.length === 0 ? (
              <div className="badges-empty">
                <Icon name="emoji_events" className="badges-empty__icon" />
                <h3>No badges found</h3>
                <p>Try adjusting your search or filter criteria</p>
              </div>
            ) : (
              filtered.map((badge, index) => (
                <motion.div
                  key={badge.id}
                  variants={fadeInUp}
                  transition={{ delay: 0.1 * (index + 1) }}
                >
                  <BadgeCard badge={badge} />
                </motion.div>
              ))
            )}
          </motion.div>
      </motion.div>
    </div>
  );
};

export default Badges;