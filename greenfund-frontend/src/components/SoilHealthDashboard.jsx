import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Line } from 'react-chartjs-2';
import StatGauge from './StatGauge';
import LoadingScreen from './LoadingScreen';
import './SoilHealthDashboard.css';

const SoilHealthDashboard = ({ farmId }) => {
  const [activeTab, setActiveTab] = useState('map');
  const [soilData, setSoilData] = useState(null);
  const [loading, setLoading] = useState(true);
  const mapContainer = useRef(null);
  const map = useRef(null);

  useEffect(() => {
    const fetchSoilData = async () => {
      try {
        const [mapData, trends, comparison, recommendations] = await Promise.all([
          fetch(`/api/soil-health/map/${farmId}`).then(res => res.json()),
          fetch(`/api/soil-health/trends/${farmId}`).then(res => res.json()),
          fetch(`/api/soil-health/comparison/${farmId}`).then(res => res.json()),
          fetch(`/api/soil-health/recommendations/${farmId}`).then(res => res.json())
        ]);

        setSoilData({
          mapData,
          trends,
          comparison,
          recommendations: recommendations.recommendations
        });

        if (mapContainer.current) {
          initializeMap(mapData);
        }
      } catch (error) {
        console.error('Error fetching soil health data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSoilData();
  }, [farmId]);

  const initializeMap = (mapData) => {
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-v9',
      center: [mapData.features[0].geometry.coordinates[0], mapData.features[0].geometry.coordinates[1]],
      zoom: 15
    });

    map.current.on('load', () => {
      // Add heatmap layer
      map.current.addLayer({
        id: 'soil-health-heat',
        type: 'heatmap',
        source: {
          type: 'geojson',
          data: mapData
        },
        paint: {
          'heatmap-weight': [
            'interpolate',
            ['linear'],
            ['get', 'health_score'],
            0, 0,
            100, 1
          ],
          'heatmap-intensity': 1,
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0, 'rgba(236,222,239,0)',
            0.2, 'rgb(208,209,230)',
            0.4, 'rgb(166,189,219)',
            0.6, 'rgb(103,169,207)',
            0.8, 'rgb(28,144,153)'
          ],
          'heatmap-radius': 30
        }
      });

      // Add point layer
      map.current.addLayer({
        id: 'soil-health-points',
        type: 'circle',
        source: {
          type: 'geojson',
          data: mapData
        },
        paint: {
          'circle-radius': 6,
          'circle-color': [
            'interpolate',
            ['linear'],
            ['get', 'health_score'],
            0, '#ff0000',
            50, '#ffff00',
            100, '#00ff00'
          ],
          'circle-opacity': 0.8
        }
      });
    });
  };

  if (loading) return <LoadingScreen />;
  if (!soilData) return null;

  return (
    <div className="soil-health-dashboard">
      <div className="dashboard-tabs">
        <button
          className={`tab ${activeTab === 'map' ? 'active' : ''}`}
          onClick={() => setActiveTab('map')}
        >
          Soil Health Map
        </button>
        <button
          className={`tab ${activeTab === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveTab('trends')}
        >
          Trends Analysis
        </button>
        <button
          className={`tab ${activeTab === 'comparison' ? 'active' : ''}`}
          onClick={() => setActiveTab('comparison')}
        >
          Regional Comparison
        </button>
        <button
          className={`tab ${activeTab === 'recommendations' ? 'active' : ''}`}
          onClick={() => setActiveTab('recommendations')}
        >
          Recommendations
        </button>
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.2 }}
        className="dashboard-content"
      >
        {activeTab === 'map' && (
          <div className="soil-map-container">
            <div ref={mapContainer} className="soil-map" />
            <div className="map-legend">
              <h3>Soil Health Score</h3>
              <div className="legend-gradient">
                <span>Poor (0)</span>
                <div className="gradient" />
                <span>Excellent (100)</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="trends-analysis">
            <div className="trends-overview">
              <h3>Overall Soil Health Trend</h3>
              <div className={`trend-indicator ${soilData.trends.overall_trend.direction}`}>
                {soilData.trends.overall_trend.direction}
              </div>
            </div>

            <div className="metrics-trends">
              <div className="metric-chart">
                <h4>Health Score Trend</h4>
                <Line
                  data={{
                    labels: soilData.trends.timeline.map(t => new Date(t.date).toLocaleDateString()),
                    datasets: [{
                      label: 'Health Score',
                      data: soilData.trends.timeline.map(t => t.health_score),
                      borderColor: 'rgb(75, 192, 192)',
                      tension: 0.1
                    }]
                  }}
                  options={{
                    responsive: true,
                    scales: {
                      y: {
                        beginAtZero: true,
                        max: 100
                      }
                    }
                  }}
                />
              </div>

              <div className="metric-chart">
                <h4>pH Level Trend</h4>
                <Line
                  data={{
                    labels: soilData.trends.timeline.map(t => new Date(t.date).toLocaleDateString()),
                    datasets: [{
                      label: 'pH Level',
                      data: soilData.trends.timeline.map(t => t.ph_level),
                      borderColor: 'rgb(153, 102, 255)',
                      tension: 0.1
                    }]
                  }}
                  options={{
                    responsive: true,
                    scales: {
                      y: {
                        min: 0,
                        max: 14
                      }
                    }
                  }}
                />
              </div>

              <div className="metric-chart">
                <h4>Nutrient Level Trend</h4>
                <Line
                  data={{
                    labels: soilData.trends.timeline.map(t => new Date(t.date).toLocaleDateString()),
                    datasets: [{
                      label: 'Nutrient Level',
                      data: soilData.trends.timeline.map(t => t.nutrient_level),
                      borderColor: 'rgb(255, 159, 64)',
                      tension: 0.1
                    }]
                  }}
                  options={{
                    responsive: true,
                    scales: {
                      y: {
                        beginAtZero: true,
                        max: 100
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'comparison' && (
          <div className="regional-comparison">
            <h3>Comparison with Regional Averages</h3>
            
            <div className="comparison-metrics">
              <div className="comparison-metric">
                <h4>Health Score</h4>
                <div className="comparison-gauges">
                  <div className="gauge-container">
                    <label>Your Farm</label>
                    <StatGauge
                      value={soilData.comparison.farm_averages.health_score}
                      max={100}
                      optimum={[70, 100]}
                    />
                  </div>
                  <div className="gauge-container">
                    <label>Regional Average</label>
                    <StatGauge
                      value={soilData.comparison.regional_averages.health_score}
                      max={100}
                      optimum={[70, 100]}
                    />
                  </div>
                </div>
                <div className="percentile">
                  Your farm is in the {soilData.comparison.comparisons.health_score.percentile}th percentile
                </div>
              </div>

              <div className="comparison-metric">
                <h4>pH Level</h4>
                <div className="comparison-gauges">
                  <div className="gauge-container">
                    <label>Your Farm</label>
                    <StatGauge
                      value={soilData.comparison.farm_averages.ph_level}
                      max={14}
                      optimum={[6, 7]}
                    />
                  </div>
                  <div className="gauge-container">
                    <label>Regional Average</label>
                    <StatGauge
                      value={soilData.comparison.regional_averages.ph_level}
                      max={14}
                      optimum={[6, 7]}
                    />
                  </div>
                </div>
                <div className="percentile">
                  Your farm is in the {soilData.comparison.comparisons.ph_level.percentile}th percentile
                </div>
              </div>

              <div className="comparison-metric">
                <h4>Nutrient Level</h4>
                <div className="comparison-gauges">
                  <div className="gauge-container">
                    <label>Your Farm</label>
                    <StatGauge
                      value={soilData.comparison.farm_averages.nutrient_level}
                      max={100}
                      optimum={[70, 100]}
                    />
                  </div>
                  <div className="gauge-container">
                    <label>Regional Average</label>
                    <StatGauge
                      value={soilData.comparison.regional_averages.nutrient_level}
                      max={100}
                      optimum={[70, 100]}
                    />
                  </div>
                </div>
                <div className="percentile">
                  Your farm is in the {soilData.comparison.comparisons.nutrient_level.percentile}th percentile
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'recommendations' && (
          <div className="recommendations">
            <h3>Soil Health Recommendations</h3>
            <div className="recommendations-list">
              {soilData.recommendations.map((rec, index) => (
                <motion.div
                  key={index}
                  className={`recommendation-card ${rec.priority}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="rec-header">
                    <h4>{rec.issue}</h4>
                    <span className="priority-badge">{rec.priority}</span>
                  </div>
                  <div className="rec-content">
                    <p><strong>Action:</strong> {rec.action}</p>
                    <p>{rec.details}</p>
                    <p className="impact"><strong>Expected Impact:</strong> {rec.expected_impact}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default SoilHealthDashboard;