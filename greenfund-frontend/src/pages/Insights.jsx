import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Icon from '../components/Icon';
import '../styles/Insights.css';

const Insights = () => {
  const emissionsData = useMemo(() => ([
    { month: 'Jan', value: 120 },
    { month: 'Feb', value: 110 },
    { month: 'Mar', value: 105 },
    { month: 'Apr', value: 98 },
    { month: 'May', value: 95 },
    { month: 'Jun', value: 90 },
  ]), []);

  const waterUsage = useMemo(() => ([
    { week: 'W1', liters: 800 },
    { week: 'W2', liters: 760 },
    { week: 'W3', liters: 720 },
    { week: 'W4', liters: 700 },
  ]), []);

  const cropMix = useMemo(() => ([
    { name: 'Maize', value: 40 },
    { name: 'Beans', value: 25 },
    { name: 'Coffee', value: 20 },
    { name: 'Bananas', value: 15 },
  ]), []);

  const COLORS = ['#2E7D32', '#A5D6A7', '#FFB74D', '#4ade80'];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="insights-loading">
          <Icon name="hourglass_empty" className="insights-loading__icon" />
          <p>Loading insights...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="insights-error">
          <Icon name="error_outline" className="insights-error__icon" />
          <h2>Failed to load insights</h2>
          <p>{error}</p>
          <button className="btn btn--primary" onClick={() => window.location.reload()}>
            <Icon name="refresh" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <motion.div 
        className="insights-page"
        initial="initial"
        animate="animate"
        exit="exit"
        variants={fadeInUp}
        transition={{ duration: 0.4 }}
      >
        <header className="insights-header">
          <motion.h1 
            variants={fadeInUp} 
            transition={{ delay: 0.1 }}
            className="insights-title"
          >
            Farm Insights
          </motion.h1>
          <motion.p 
            variants={fadeInUp}
            transition={{ delay: 0.2 }}
            className="insights-desc"
          >
            Data-driven insights and recommendations for sustainable farming
          </motion.p>
        </header>

        <motion.div 
          className="insights-row"
          variants={fadeInUp}
          transition={{ delay: 0.3 }}
        >
          <div className="insights-col insights-col-wide insights-card">
            <h3 className="insights-card-title">
              <Icon name="trending_down" />
              Emissions Trend
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={emissionsData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--background-secondary)',
                    border: '1px solid var(--border-light)'
                  }}
                  labelStyle={{ color: 'var(--text-primary)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="var(--primary-green-500)" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: 'var(--primary-green-500)', strokeWidth: 2, stroke: 'var(--background-secondary)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          <div className="insights-col insights-card">
            <h3 className="insights-card-title">
              <Icon name="water_drop" />
              Water Usage
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={waterUsage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: 'var(--background-secondary)',
                    border: '1px solid var(--border-light)'
                  }}
                  labelStyle={{ color: 'var(--text-primary)' }}
                />
                <Bar 
                  dataKey="liters" 
                  fill="var(--primary-green-200)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          className="insights-row"
          variants={fadeInUp}
          transition={{ delay: 0.4 }}
        >
          <div className="insights-col insights-card">
            <h3 className="insights-card-title">
              <Icon name="pie_chart" />
              Crop Distribution
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie 
                  data={cropMix} 
                  dataKey="value" 
                  nameKey="name" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={80} 
                  label
                >
                  {cropMix.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: 'var(--background-secondary)',
                    border: '1px solid var(--border-light)'
                  }}
                  labelStyle={{ color: 'var(--text-primary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="insights-col insights-col-wide insights-card">
            <h3 className="insights-card-title">
              <Icon name="lightbulb" />
              Recommendations
            </h3>
            <ul className="insights-list">
              <li>Adopt drip irrigation to reduce water usage by another 10%</li>
              <li>Rotate crops to improve soil fertility and reduce pests</li>
              <li>Apply compost biweekly to enhance organic matter</li>
              <li>Install soil moisture sensors for precise irrigation timing</li>
              <li>Consider agroforestry techniques to increase biodiversity</li>
            </ul>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Insights;