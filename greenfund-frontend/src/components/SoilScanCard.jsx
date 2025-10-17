import { motion } from 'framer-motion';
import Icon from './Icon';

const SoilScanCard = ({ scan }) => {
  return (
    <motion.article
      whileHover={{ y: -2, scale: 1.01 }}
      className="soilscan-card"
      role="article"
      aria-label={`Soil scan ${scan.id}`}
    >
      <div className="soilscan-header">
        <h3 className="soilscan-title">{scan.field_name}</h3>
        <time className="soilscan-date" dateTime={scan.date}>
          {new Date(scan.date).toLocaleDateString()}
        </time>
      </div>

      <div className="soilscan-grid">
        <div className="soilscan-metric">
          <div className="soilscan-label">
            <Icon name="water_drop" />
            Moisture
          </div>
          <div className="soilscan-value">{scan.moisture}%</div>
        </div>

        <div className="soilscan-metric">
          <div className="soilscan-label">
            <Icon name="science" />
            pH Level
          </div>
          <div className="soilscan-value">{scan.ph}</div>
        </div>

        <div className="soilscan-metric">
          <div className="soilscan-label">
            <Icon name="grass" />
            Nitrogen
          </div>
          <div className="soilscan-value">{scan.nitrogen} ppm</div>
        </div>

        <div className="soilscan-metric">
          <div className="soilscan-label">
            <Icon name="eco" />
            Phosphorus
          </div>
          <div className="soilscan-value">{scan.phosphorus} ppm</div>
        </div>

        {scan.recommendation && (
          <div className="soilscan-reco">
            <Icon name="tips_and_updates" />
            {scan.recommendation}
          </div>
        )}
      </div>
    </motion.article>
  );
};

export default SoilScanCard;