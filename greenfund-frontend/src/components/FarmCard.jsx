import { motion } from 'framer-motion';

const FarmCard = ({ farm = {}, onClick }) => {
  const name = farm.name || 'Unnamed Farm';
  const location = farm.location || 'Unknown';
  const size = typeof farm.size_hectares === 'number' ? `${farm.size_hectares}` : (farm.size_hectares ?? 'N/A');
  const crops = Array.isArray(farm.crops) ? farm.crops.join(', ') : (farm.crops || '—');
  const carbon = farm.carbon_footprint != null ? `${farm.carbon_footprint} kg CO₂` : '—';

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="farm-card card cursor-pointer"
      onClick={() => onClick && onClick(farm)}
    >
      <h3 className="farm-card-title">{name}</h3>
      <div className="farm-card-meta">
        <p>Location: {location}</p>
        <p>Size: {size} hectares</p>
        <p>Crops: {crops}</p>
      </div>
      <div className="farm-card-footer">
        <span className="chip">{carbon}</span>
        <span className="material-icons farm-card-icon">arrow_forward</span>
      </div>
    </motion.div>
  );
};

export default FarmCard;