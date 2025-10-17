import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CropRecommendations = ({ recommendations, onSelect }) => {
  const [selectedSeason, setSelectedSeason] = useState('all');
  const [showDetails, setShowDetails] = useState(null);

  const seasonEmoji = {
    spring: '🌱',
    summer: '☀️',
    autumn: '🍂',
    winter: '❄️',
  };

  const renderSuccessRate = (rate) => {
    const color = rate >= 80 ? 'var(--success-500)' : 
                 rate >= 60 ? 'var(--warning-500)' : 
                 'var(--danger-500)';
    return (
      <div className="success-rate" style={{ color }}>
        {rate}% Success Rate
      </div>
    );
  };

  const filterRecommendations = () => {
    if (selectedSeason === 'all') {
      return recommendations.rotation_plan;
    }
    return recommendations.rotation_plan.filter(plan => plan.season === selectedSeason);
  };

  return (
    <div className="crop-recommendations">
      <div className="crop-recommendations__header">
        <h2 className="crop-recommendations__title">
          Crop Recommendations
        </h2>
        <div className="crop-recommendations__filters">
          <button 
            className={`filter-btn ${selectedSeason === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedSeason('all')}
          >
            All Seasons
          </button>
          {Object.keys(seasonEmoji).map(season => (
            <button
              key={season}
              className={`filter-btn ${selectedSeason === season ? 'active' : ''}`}
              onClick={() => setSelectedSeason(season)}
            >
              {seasonEmoji[season]} {season.charAt(0).toUpperCase() + season.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="crop-recommendations__grid">
        {filterRecommendations().map((plan, index) => (
          <motion.div
            key={plan.season}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="crop-card"
            onClick={() => setShowDetails(showDetails === plan.season ? null : plan.season)}
          >
            <div className="crop-card__header">
              <span className="crop-card__season">
                {seasonEmoji[plan.season]} {plan.season.charAt(0).toUpperCase() + plan.season.slice(1)}
              </span>
              {renderSuccessRate(recommendations.success_rates[plan.primary_crop])}
            </div>

            <h3 className="crop-card__crop">{plan.primary_crop}</h3>

            <AnimatePresence>
              {showDetails === plan.season && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="crop-card__details"
                >
                  <div className="crop-card__section">
                    <h4>Alternative Crops:</h4>
                    <ul>
                      {plan.alternatives.map(crop => (
                        <li key={crop}>
                          {crop} ({recommendations.success_rates[crop]}% success rate)
                        </li>
                      ))}
                    </ul>
                  </div>

                  {plan.companion_plants.length > 0 && (
                    <div className="crop-card__section">
                      <h4>Companion Plants:</h4>
                      <div className="companion-plants">
                        {plan.companion_plants.map(plant => (
                          <span key={plant} className="companion-plant">
                            {plant}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {recommendations.ai_insights.recommendations.map((insight, i) => (
                    <div key={i} className="crop-card__insight">
                      <span className="material-symbols-outlined">tips_and_updates</span>
                      {insight}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              className="crop-card__button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(plan);
              }}
            >
              Select Crop Plan
            </button>
          </motion.div>
        ))}
      </div>

      <div className="crop-recommendations__forecast">
        <h3>Seasonal Forecast</h3>
        <div className="forecast-details">
          <div className="forecast-condition">
            <span className="material-symbols-outlined">
              {recommendations.seasonal_forecast.conditions === 'favorable' ? 'sentiment_satisfied' :
               recommendations.seasonal_forecast.conditions === 'moderate' ? 'sentiment_neutral' :
               'sentiment_concerned'}
            </span>
            <span>
              {recommendations.seasonal_forecast.conditions.charAt(0).toUpperCase() + 
               recommendations.seasonal_forecast.conditions.slice(1)} Conditions
            </span>
          </div>
          
          <div className="forecast-confidence">
            Forecast Confidence: {Math.round(recommendations.seasonal_forecast.confidence * 100)}%
          </div>
        </div>

        <div className="forecast-insights">
          {recommendations.seasonal_forecast.risks.length > 0 && (
            <div className="forecast-risks">
              <h4>Potential Risks:</h4>
              <ul>
                {recommendations.seasonal_forecast.risks.map((risk, index) => (
                  <li key={index}>
                    <span className="material-symbols-outlined">warning</span>
                    {risk}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {recommendations.seasonal_forecast.opportunities.length > 0 && (
            <div className="forecast-opportunities">
              <h4>Opportunities:</h4>
              <ul>
                {recommendations.seasonal_forecast.opportunities.map((opportunity, index) => (
                  <li key={index}>
                    <span className="material-symbols-outlined">check_circle</span>
                    {opportunity}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CropRecommendations;