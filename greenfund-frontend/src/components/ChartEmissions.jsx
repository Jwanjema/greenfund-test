import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from './Icon';

const ChartEmissions = ({ isLoading, error }) => {
  // Enhanced mock data with actual and projected values
  const data = [
    { month: 'Jan', actual: 65, projected: null },
    { month: 'Feb', actual: 59, projected: null },
    { month: 'Mar', actual: 80, projected: null },
    { month: 'Apr', actual: 81, projected: null },
    { month: 'May', actual: 56, projected: null },
    { month: 'Jun', actual: 55, projected: null },
    { month: 'Jul', actual: 40, projected: 42 },
    { month: 'Aug', actual: null, projected: 38 },
    { month: 'Sep', actual: null, projected: 35 },
    { month: 'Oct', actual: null, projected: 33 },
    { month: 'Nov', actual: null, projected: 30 },
    { month: 'Dec', actual: null, projected: 28 },
  ];

  if (isLoading) {
    return (
      <div className="chart-container chart-container--loading">
        <div className="chart-skeleton">
          <div className="chart-skeleton__header" />
          <div className="chart-skeleton__body" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="chart-container chart-container--error">
        <div className="chart-error">
          <Icon name="error" className="chart-error__icon" />
          <h3 className="chart-error__title">Unable to load chart data</h3>
          <p className="chart-error__message">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      className="chart-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="chart-header">
        <div>
          <h3 className="chart-title">Carbon Emissions Trend</h3>
          <p className="chart-subtitle">Monthly emissions data and projections</p>
        </div>
        <div className="chart-actions">
          <div className="chart-legend">
            <span className="chart-legend__item">
              <span className="chart-legend__color chart-legend__color--actual" />
              Actual
            </span>
            <span className="chart-legend__item">
              <span className="chart-legend__color chart-legend__color--projected" />
              Projected
            </span>
          </div>
          <select className="chart-select">
            <option value="6m">Last 6 months</option>
            <option value="1y">Last year</option>
            <option value="all">All time</option>
          </select>
        </div>
      </div>
      
      <div className="chart-content">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
            <XAxis
              dataKey="month"
              tick={{ fill: 'var(--text-secondary)' }}
              tickLine={{ stroke: 'var(--border-light)' }}
            />
            <YAxis
              tick={{ fill: 'var(--text-secondary)' }}
              tickLine={{ stroke: 'var(--border-light)' }}
              tickFormatter={value => `${value}t`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--background-secondary)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)'
              }}
              labelStyle={{ color: 'var(--text-primary)' }}
            />
            <Line
              type="monotone"
              dataKey="actual"
              name="Actual Emissions"
              stroke="var(--primary-green-500)"
              strokeWidth={2}
              dot={{
                fill: 'var(--primary-green-500)',
                strokeWidth: 2,
                r: 4,
                strokeDasharray: ''
              }}
              activeDot={{
                fill: 'var(--primary-green-500)',
                stroke: 'var(--white)',
                strokeWidth: 2,
                r: 6
              }}
            />
            <Line
              type="monotone"
              dataKey="projected"
              name="Projected Emissions"
              stroke="var(--primary-green-300)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{
                fill: 'var(--primary-green-300)',
                strokeWidth: 2,
                r: 4,
                strokeDasharray: ''
              }}
              activeDot={{
                fill: 'var(--primary-green-300)',
                stroke: 'var(--white)',
                strokeWidth: 2,
                r: 6
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-footer">
        <div className="chart-stats">
          <div className="chart-stat">
            <span className="chart-stat__label">Average</span>
            <span className="chart-stat__value">62.3t</span>
            <span className="chart-stat__change chart-stat__change--decrease">
              <Icon name="trending_down" />
              8.5%
            </span>
          </div>
          <div className="chart-stat">
            <span className="chart-stat__label">Projected EOY</span>
            <span className="chart-stat__value">28t</span>
            <span className="chart-stat__change chart-stat__change--decrease">
              <Icon name="trending_down" />
              12.3%
            </span>
          </div>
        </div>
        <motion.button
          className="btn btn--secondary btn--icon"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Icon name="download" />
          Export Data
        </motion.button>
      </div>
    </motion.div>
  );
};

export default ChartEmissions;