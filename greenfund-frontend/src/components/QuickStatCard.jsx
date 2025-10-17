import { motion } from 'framer-motion';
import Icon from './Icon';

const QuickStatCard = ({ title, value, icon, change, isPositive }) => {
  return (
    <motion.div
      className="stat-card"
      whileHover={{ y: -5, boxShadow: 'var(--shadow-md)' }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="stat-card__header">
        <h3 className="stat-card__title">{title}</h3>
        <div className="stat-card__icon">
          <Icon name={icon} />
        </div>
      </div>
      <p className="stat-card__value">{value}</p>
      {change && (
        <p
          className={`stat-card__change ${
            isPositive
              ? 'stat-card__change--positive'
              : 'stat-card__change--negative'
          }`}
        >
          {isPositive ? '▲' : '▼'} {change}
        </p>
      )}
    </motion.div>
  );
};

export default QuickStatCard;