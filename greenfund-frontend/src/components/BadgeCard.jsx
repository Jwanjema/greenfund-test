import { motion } from 'framer-motion';
import Icon from './Icon';

const BadgeCard = ({ badge }) => {
  const getLevelClass = (level) => {
    if (!level) return '';
    return `badge-card__progress-fill--${level.toLowerCase()}`;
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="badge-card"
      role="article"
      aria-label={`Badge ${badge.name}`}
    >
      <div className="badge-card__header">
        <div className="badge-card__icon">
          <Icon name={badge.icon} />
        </div>
        <div>
          <h3 className="badge-card__title">{badge.name}</h3>
          {badge.level && (
            <div className="badge-card__level">{badge.level} Level</div>
          )}
        </div>
      </div>

      <p className="badge-card__description">{badge.description}</p>

      <div className="badge-card__progress">
        <div className="badge-card__progress-bar">
          <motion.div
            className={`badge-card__progress-fill ${getLevelClass(badge.level)}`}
            initial={{ width: 0 }}
            animate={{ width: `${badge.progress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="badge-card__footer">
        <span>Progress: {badge.progress}%</span>
        <time dateTime={badge.date}>
          {new Date(badge.date).toLocaleDateString()}
        </time>
      </div>
    </motion.div>
  );
};

export default BadgeCard;