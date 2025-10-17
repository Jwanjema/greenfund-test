import React from 'react';
import { motion } from 'framer-motion';

const SoilAnalysisResults = ({ analysis }) => {
  const {
    soil_health_score,
    detailed_metrics,
    recommendations = [],
    analysis_timestamp,
    nutrient_levels = {},
  } = analysis;

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const renderHealthScore = (score) => {
    let color = 'var(--danger-500)';
    if (score >= 80) color = 'var(--success-500)';
    else if (score >= 60) color = 'var(--warning-500)';

    return (
      <div className="soil-analysis__score">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="soil-analysis__score-value"
          style={{ color }}
        >
          {score}
        </motion.div>
        <div className="soil-analysis__score-label">Soil Health Score</div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="soil-analysis"
    >
      <div className="soil-analysis__header">
        <h3 className="soil-analysis__title">Soil Analysis Results</h3>
        <span className="soil-analysis__date">
          {formatDate(analysis_timestamp)}
        </span>
      </div>

      {renderHealthScore(soil_health_score)}

      <div className="soil-analysis__grid">
        {/* Moisture Content */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="soil-analysis__card"
        >
          <div className="soil-analysis__card-title">Moisture Content</div>
          <div className="soil-analysis__card-value">
            {Math.round(detailed_metrics.moisture_estimate * 100)}
            <span className="soil-analysis__card-unit">%</span>
          </div>
        </motion.div>

        {/* pH Level */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="soil-analysis__card"
        >
          <div className="soil-analysis__card-title">pH Level</div>
          <div className="soil-analysis__card-value">
            {nutrient_levels.ph || '—'}
          </div>
        </motion.div>

        {/* Nitrogen Content */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="soil-analysis__card"
        >
          <div className="soil-analysis__card-title">Nitrogen Content</div>
          <div className="soil-analysis__card-value">
            {nutrient_levels.nitrogen || '—'}
            <span className="soil-analysis__card-unit">mg/kg</span>
          </div>
        </motion.div>

        {/* Phosphorus Content */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="soil-analysis__card"
        >
          <div className="soil-analysis__card-title">Phosphorus Content</div>
          <div className="soil-analysis__card-value">
            {nutrient_levels.phosphorus || '—'}
            <span className="soil-analysis__card-unit">mg/kg</span>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="soil-analysis__recommendations"
      >
        <h4 className="soil-analysis__recommendations-title">
          AI Recommendations
        </h4>
        {recommendations.map((recommendation, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 + index * 0.1 }}
            className="soil-analysis__recommendation"
          >
            <span className="material-symbols-outlined">eco</span>
            <span>{recommendation}</span>
          </motion.div>
        ))}
      </motion.div>

      <div className="confidence-indicator">
        <span>Analysis Confidence:</span>
        <div className="confidence-indicator__bar">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${detailed_metrics.confidence_score * 100}%` }}
            transition={{ delay: 0.7 }}
            className="confidence-indicator__fill"
          />
        </div>
        <span>{Math.round(detailed_metrics.confidence_score * 100)}%</span>
      </div>
    </motion.div>
  );
};

export default SoilAnalysisResults;