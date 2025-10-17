import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Icon from '../components/Icon';

const Credits = () => {
  const credits = useMemo(() => ([
    { month: 'Jan', credits: 12, value: 1440 },
    { month: 'Feb', credits: 10, value: 1200 },
    { month: 'Mar', credits: 14, value: 1680 },
    { month: 'Apr', credits: 16, value: 1920 },
    { month: 'May', credits: 18, value: 2160 },
    { month: 'Jun', credits: 20, value: 2400 },
  ]), []);

  const balance = credits.reduce((acc, c) => acc + c.credits, 0);
  const totalValue = credits.reduce((acc, c) => acc + c.value, 0);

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
          className="credits-page"
          initial="initial"
          animate="animate"
          exit="exit"
          variants={fadeInUp}
          transition={{ duration: 0.4 }}
        >
          <header className="credits-header">
            <div>
              <motion.h1 
                variants={fadeInUp} 
                transition={{ delay: 0.1 }}
                className="credits-title"
              >
                Carbon Credits
              </motion.h1>
              <motion.p 
                variants={fadeInUp}
                transition={{ delay: 0.2 }}
                className="credits-subtitle"
              >
                Manage and trade your carbon credits
              </motion.p>
            </div>
            <motion.button
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
              className="btn btn--primary"
            >
              <Icon name="swap_horiz" />
              Trade Credits
            </motion.button>
          </header>

          <div className="credits-overview">
            <motion.div 
              className="credits-card"
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
            >
              <div className="credits-card__header">
                <h3 className="credits-card__title">
                  <Icon name="account_balance" />
                  Current Balance
                </h3>
                <span className="credits-card__trend positive">
                  <Icon name="trending_up" />
                  +15%
                </span>
              </div>
              <div className="credits-card__value">{balance} tCO₂e</div>
              <div className="credits-card__info">≈ ${totalValue.toLocaleString()} USD</div>
              <p className="credits-card__description">
                Your current carbon credit balance. Trade or transfer credits in the marketplace.
              </p>
              <div className="credits-card__actions">
                <button className="btn btn--secondary">
                  <Icon name="history" />
                  History
                </button>
                <button className="btn btn--secondary">
                  <Icon name="send" />
                  Transfer
                </button>
              </div>
            </motion.div>

            <motion.div 
              className="credits-chart"
              variants={fadeInUp}
              transition={{ delay: 0.4 }}
            >
              <div className="credits-chart__header">
                <h3 className="credits-chart__title">Credits Earned</h3>
                <div className="credits-chart__actions">
                  <div className="credits-chart__period">
                    <button className="btn btn--secondary is-active">6M</button>
                    <button className="btn btn--secondary">1Y</button>
                    <button className="btn btn--secondary">All</button>
                  </div>
                  <button className="btn btn--secondary btn--icon">
                    <Icon name="download" />
                  </button>
                </div>
              </div>
              <div className="credits-chart__container">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={credits} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      width={60}
                    />
                    <Tooltip 
                      contentStyle={{
                        background: 'var(--color-background-card)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)'
                      }}
                    />
                    <Bar 
                      dataKey="credits" 
                      fill="var(--color-primary)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          <motion.div 
            className="credits-marketplace"
            variants={fadeInUp}
            transition={{ delay: 0.5 }}
          >
            <div className="credits-marketplace__header">
              <h3 className="credits-marketplace__title">
                <Icon name="storefront" />
                Marketplace
              </h3>
              <button className="btn btn--secondary">
                View All
                <Icon name="arrow_forward" />
              </button>
            </div>
            <div className="credits-marketplace__content">
              <div className="credits-marketplace__empty">
                <Icon name="shopping_cart" className="credits-marketplace__empty-icon" />
                <h3>Marketplace Coming Soon</h3>
                <p>Trade carbon credits directly with other farmers and organizations</p>
                <button className="btn btn--primary">
                  Get Notified
                  <Icon name="notifications" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
};

export default Credits;