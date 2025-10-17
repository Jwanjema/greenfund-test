import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import StatGauge from './StatGauge';
import LoadingScreen from './LoadingScreen';
import './EnvironmentalDashboard.css';

const EnvironmentalDashboard = ({ farmId }) => {
  const [activeTab, setActiveTab] = useState('carbon');
  const [environmentalData, setEnvironmentalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEnvironmentalData = async () => {
      try {
        setLoading(true);
        const [carbon, sustainability, resources, report] = await Promise.all([
          fetch(`/api/environmental/carbon-footprint/${farmId}`).then(res => res.json()),
          fetch(`/api/environmental/sustainability/${farmId}`).then(res => res.json()),
          fetch(`/api/environmental/resources/${farmId}`).then(res => res.json()),
          fetch(`/api/environmental/report/${farmId}`).then(res => res.json())
        ]);

        setEnvironmentalData({
          carbon,
          sustainability,
          resources,
          report
        });
      } catch (err) {
        setError('Failed to load environmental data');
        console.error('Environmental data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEnvironmentalData();
  }, [farmId]);

  if (loading) return <LoadingScreen />;
  if (error) return <div className="error-message">{error}</div>;
  if (!environmentalData) return null;

  return (
    <div className="environmental-dashboard">
      <div className="dashboard-tabs">
        <button
          className={`tab ${activeTab === 'carbon' ? 'active' : ''}`}
          onClick={() => setActiveTab('carbon')}
        >
          Carbon Footprint
        </button>
        <button
          className={`tab ${activeTab === 'sustainability' ? 'active' : ''}`}
          onClick={() => setActiveTab('sustainability')}
        >
          Sustainability
        </button>
        <button
          className={`tab ${activeTab === 'resources' ? 'active' : ''}`}
          onClick={() => setActiveTab('resources')}
        >
          Resource Usage
        </button>
        <button
          className={`tab ${activeTab === 'impact' ? 'active' : ''}`}
          onClick={() => setActiveTab('impact')}
        >
          Environmental Impact
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="dashboard-content"
        >
          {activeTab === 'carbon' && (
            <CarbonFootprint data={environmentalData.carbon} />
          )}
          {activeTab === 'sustainability' && (
            <SustainabilityScore data={environmentalData.sustainability} />
          )}
          {activeTab === 'resources' && (
            <ResourceUsage data={environmentalData.resources} />
          )}
          {activeTab === 'impact' && (
            <EnvironmentalBenefits data={environmentalData.report.environmental_benefits} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const CarbonFootprint = ({ data }) => {
  return (
    <div className="carbon-footprint">
      <div className="overview-card">
        <h3>Total Carbon Footprint</h3>
        <div className="total-emissions">
          <span className="value">{Math.round(data.total_emissions)}</span>
          <span className="unit">kg CO₂e</span>
        </div>
      </div>

      <div className="emissions-breakdown">
        <h3>Emissions Breakdown</h3>
        <div className="chart-container">
          <Doughnut
            data={{
              labels: ['Equipment', 'Fertilizer', 'Soil'],
              datasets: [{
                data: [
                  data.equipment_emissions,
                  data.fertilizer_emissions,
                  data.soil_emissions
                ],
                backgroundColor: [
                  'rgb(255, 99, 132)',
                  'rgb(54, 162, 235)',
                  'rgb(255, 206, 86)'
                ]
              }]
            }}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'right'
                }
              }
            }}
          />
        </div>
      </div>

      <div className="emission-cards">
        <div className="emission-card">
          <h4>Equipment Emissions</h4>
          <span className="value">{Math.round(data.equipment_emissions)}</span>
          <span className="unit">kg CO₂e</span>
        </div>
        <div className="emission-card">
          <h4>Fertilizer Emissions</h4>
          <span className="value">{Math.round(data.fertilizer_emissions)}</span>
          <span className="unit">kg CO₂e</span>
        </div>
        <div className="emission-card">
          <h4>Soil Emissions</h4>
          <span className="value">{Math.round(data.soil_emissions)}</span>
          <span className="unit">kg CO₂e</span>
        </div>
      </div>
    </div>
  );
};

const SustainabilityScore = ({ data }) => {
  const { overall_score, component_scores, details } = data;

  return (
    <div className="sustainability-score">
      <div className="overview-card">
        <h3>Overall Sustainability Score</h3>
        <StatGauge
          value={overall_score}
          max={100}
          optimum={[70, 100]}
          size="large"
        />
      </div>

      <div className="component-scores">
        <h3>Component Scores</h3>
        <div className="scores-grid">
          <div className="score-card">
            <h4>Farming Practices</h4>
            <StatGauge
              value={component_scores.practices_score}
              max={100}
              optimum={[70, 100]}
            />
            <div className="practices-list">
              {details.practices.implemented_practices.map((practice, index) => (
                <div key={index} className="practice-item">
                  {practice}
                </div>
              ))}
            </div>
          </div>

          <div className="score-card">
            <h4>Water Efficiency</h4>
            <StatGauge
              value={component_scores.water_efficiency}
              max={100}
              optimum={[70, 100]}
            />
            <div className="water-metrics">
              <div className="metric">
                <label>Total Usage</label>
                <span className="value">{Math.round(details.water_usage.total_usage / 1000)} m³</span>
              </div>
              <div className="metric">
                <label>Efficiency Score</label>
                <span className="value">{Math.round(details.water_usage.efficiency_score)}%</span>
              </div>
            </div>
          </div>

          <div className="score-card">
            <h4>Soil Health</h4>
            <StatGauge
              value={component_scores.soil_health}
              max={100}
              optimum={[70, 100]}
            />
          </div>

          <div className="score-card">
            <h4>Biodiversity</h4>
            <StatGauge
              value={component_scores.biodiversity}
              max={100}
              optimum={[70, 100]}
            />
            <div className="biodiversity-metrics">
              <div className="metric">
                <label>Species Count</label>
                <span className="value">{details.biodiversity_metrics.species_count}</span>
              </div>
              <div className="metric">
                <label>Native Species</label>
                <span className="value">{Math.round(details.biodiversity_metrics.native_species_ratio * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ResourceUsage = ({ data }) => {
  const { current_usage, efficiency_metrics, trends } = data;

  return (
    <div className="resource-usage">
      <div className="usage-overview">
        <h3>Current Resource Usage</h3>
        <div className="usage-cards">
          <div className="usage-card">
            <h4>Water Usage</h4>
            <span className="value">{Math.round(current_usage.water.total_usage / 1000)}</span>
            <span className="unit">m³</span>
            <StatGauge
              value={efficiency_metrics.water_efficiency}
              max={100}
              optimum={[70, 100]}
              label="Efficiency"
            />
          </div>
          <div className="usage-card">
            <h4>Energy Usage</h4>
            <span className="value">{Math.round(current_usage.energy.total_usage)}</span>
            <span className="unit">kWh</span>
            <StatGauge
              value={efficiency_metrics.energy_efficiency}
              max={100}
              optimum={[70, 100]}
              label="Efficiency"
            />
          </div>
          <div className="usage-card">
            <h4>Materials Usage</h4>
            <span className="value">{Math.round(current_usage.materials.total_usage)}</span>
            <span className="unit">kg</span>
            <StatGauge
              value={efficiency_metrics.material_efficiency}
              max={100}
              optimum={[70, 100]}
              label="Efficiency"
            />
          </div>
        </div>
      </div>

      <div className="usage-trends">
        <h3>Resource Usage Trends</h3>
        <div className="trend-charts">
          <div className="trend-chart">
            <h4>Water Usage Trend</h4>
            <Line
              data={{
                labels: trends.dates,
                datasets: [{
                  label: 'Water Usage (m³)',
                  data: trends.water_usage,
                  borderColor: 'rgb(54, 162, 235)',
                  tension: 0.1
                }]
              }}
              options={{
                responsive: true,
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }}
            />
          </div>

          <div className="trend-chart">
            <h4>Energy Usage Trend</h4>
            <Line
              data={{
                labels: trends.dates,
                datasets: [{
                  label: 'Energy Usage (kWh)',
                  data: trends.energy_usage,
                  borderColor: 'rgb(255, 99, 132)',
                  tension: 0.1
                }]
              }}
              options={{
                responsive: true,
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="efficiency-recommendations">
        <h3>Efficiency Recommendations</h3>
        <div className="recommendations-list">
          {data.recommendations.map((rec, index) => (
            <motion.div
              key={index}
              className="recommendation-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <h4>{rec.title}</h4>
              <p>{rec.description}</p>
              <div className="potential-impact">
                <label>Potential Impact</label>
                <StatGauge
                  value={rec.impact_score}
                  max={100}
                  optimum={[70, 100]}
                  size="small"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const EnvironmentalBenefits = ({ data }) => {
  return (
    <div className="environmental-benefits">
      <div className="benefits-overview">
        <h3>Environmental Benefits Score</h3>
        <StatGauge
          value={data.total_benefit_score}
          max={100}
          optimum={[70, 100]}
          size="large"
        />
      </div>

      <div className="benefits-breakdown">
        <div className="benefit-card">
          <h4>Carbon Sequestration</h4>
          <span className="value">{Math.round(data.carbon_sequestration.amount)}</span>
          <span className="unit">tonnes CO₂</span>
          <StatGauge
            value={data.carbon_sequestration.score}
            max={100}
            optimum={[70, 100]}
          />
        </div>

        <div className="benefit-card">
          <h4>Biodiversity Impact</h4>
          <div className="biodiversity-metrics">
            <div className="metric">
              <label>Species Count</label>
              <span className="value">{data.biodiversity_impact.metrics.species_count}</span>
            </div>
            <div className="metric">
              <label>Habitat Area</label>
              <span className="value">{data.biodiversity_impact.metrics.habitat_area} ha</span>
            </div>
          </div>
          <StatGauge
            value={data.biodiversity_impact.score}
            max={100}
            optimum={[70, 100]}
          />
        </div>

        <div className="benefit-card">
          <h4>Water Conservation</h4>
          <span className="value">
            {Math.round(data.water_conservation.metrics.water_saved / 1000)}
          </span>
          <span className="unit">m³ saved</span>
          <StatGauge
            value={data.water_conservation.score}
            max={100}
            optimum={[70, 100]}
          />
        </div>
      </div>
    </div>
  );
};

export default EnvironmentalDashboard;