import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { FaLeaf, FaClock, FaTractor, FaChartLine } from 'react-icons/fa';
import StatGauge from './StatGauge';
import LoadingScreen from './LoadingScreen';
import './FarmManagement.css';

const FarmManagement = ({ farmId }) => {
  const [activeTab, setActiveTab] = useState('plots');
  const [farmData, setFarmData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mapContainer = useRef(null);
  const map = useRef(null);

  useEffect(() => {
    const fetchFarmData = async () => {
      try {
        setLoading(true);
        const [plots, calendar, resources, forecast, costs] = await Promise.all([
          fetch(`/api/farm-management/plots/${farmId}`).then(res => res.json()),
          fetch(`/api/farm-management/calendar/${farmId}`).then(res => res.json()),
          fetch(`/api/farm-management/resources/${farmId}`).then(res => res.json()),
          fetch(`/api/farm-management/forecast/${farmId}`).then(res => res.json()),
          fetch(`/api/farm-management/costs/${farmId}`).then(res => res.json())
        ]);

        setFarmData({
          plots,
          calendar,
          resources,
          forecast,
          costs
        });

        if (mapContainer.current) {
          initializeMap(plots);
        }
      } catch (err) {
        setError('Failed to load farm data');
        console.error('Farm data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFarmData();
  }, [farmId]);

  const initializeMap = (plotData) => {
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-v9',
      center: [plotData.features[0].geometry.coordinates[0], plotData.features[0].geometry.coordinates[1]],
      zoom: 15
    });

    map.current.on('load', () => {
      // Add plot polygons
      map.current.addSource('plots', {
        type: 'geojson',
        data: plotData
      });

      map.current.addLayer({
        id: 'plot-fills',
        type: 'fill',
        source: 'plots',
        paint: {
          'fill-color': [
            'match',
            ['get', 'status'],
            'active', '#4CAF50',
            'planned', '#2196F3',
            'fallow', '#FFC107',
            '#E91E63'  // default
          ],
          'fill-opacity': 0.6
        }
      });

      map.current.addLayer({
        id: 'plot-borders',
        type: 'line',
        source: 'plots',
        paint: {
          'line-color': '#000',
          'line-width': 2
        }
      });

      // Add plot labels
      map.current.addLayer({
        id: 'plot-labels',
        type: 'symbol',
        source: 'plots',
        layout: {
          'text-field': ['concat', ['get', 'name'], '\n', ['get', 'crop']],
          'text-anchor': 'center',
          'text-size': 12
        },
        paint: {
          'text-color': '#000',
          'text-halo-color': '#fff',
          'text-halo-width': 1
        }
      });
    });
  };

  if (loading) return <LoadingScreen />;
  if (error) return <div className="error-message">{error}</div>;
  if (!farmData) return null;

  return (
    <div className="farm-management">
      <div className="management-tabs">
        <button
          className={`tab ${activeTab === 'plots' ? 'active' : ''}`}
          onClick={() => setActiveTab('plots')}
        >
          <FaLeaf /> Plot Map
        </button>
        <button
          className={`tab ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          <FaClock /> Crop Calendar
        </button>
        <button
          className={`tab ${activeTab === 'resources' ? 'active' : ''}`}
          onClick={() => setActiveTab('resources')}
        >
          <FaTractor /> Resources
        </button>
        <button
          className={`tab ${activeTab === 'analysis' ? 'active' : ''}`}
          onClick={() => setActiveTab('analysis')}
        >
          <FaChartLine /> Analysis
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="management-content"
        >
          {activeTab === 'plots' && (
            <PlotMap data={farmData.plots} mapContainer={mapContainer} />
          )}
          {activeTab === 'calendar' && (
            <CropCalendar data={farmData.calendar} />
          )}
          {activeTab === 'resources' && (
            <ResourceTracking data={farmData.resources} />
          )}
          {activeTab === 'analysis' && (
            <FarmAnalysis forecast={farmData.forecast} costs={farmData.costs} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const PlotMap = ({ data, mapContainer }) => {
  return (
    <div className="plot-map">
      <div className="map-container" ref={mapContainer} />
      <div className="plot-list">
        <h3>Plot Details</h3>
        <div className="plots">
          {data.features.map((plot) => (
            <motion.div
              key={plot.properties.id}
              className={`plot-card ${plot.properties.status}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h4>{plot.properties.name}</h4>
              <div className="plot-info">
                <div className="info-item">
                  <label>Crop</label>
                  <span className="value">{plot.properties.crop}</span>
                </div>
                <div className="info-item">
                  <label>Area</label>
                  <span className="value">{plot.properties.area} ha</span>
                </div>
                <div className="info-item">
                  <label>Status</label>
                  <span className="value status">{plot.properties.status}</span>
                </div>
              </div>
              <div className="plot-dates">
                <div className="date">
                  <label>Planted</label>
                  <span className="value">
                    {plot.properties.planting_date
                      ? new Date(plot.properties.planting_date).toLocaleDateString()
                      : 'Not planted'}
                  </span>
                </div>
                <div className="date">
                  <label>Harvest Due</label>
                  <span className="value">
                    {plot.properties.harvest_date
                      ? new Date(plot.properties.harvest_date).toLocaleDateString()
                      : 'Not scheduled'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const CropCalendar = ({ data }) => {
  const { current_crops, upcoming_plantings, scheduled_tasks, calendar_events } = data;

  return (
    <div className="crop-calendar">
      <div className="calendar-overview">
        <div className="current-crops">
          <h3>Current Crops</h3>
          <div className="crops-grid">
            {current_crops.map((crop) => (
              <motion.div
                key={crop.plot_id}
                className="crop-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h4>{crop.plot_name}</h4>
                <div className="crop-info">
                  <div className="info-item">
                    <label>Crop</label>
                    <span className="value">{crop.crop}</span>
                  </div>
                  <div className="info-item">
                    <label>Days to Harvest</label>
                    <span className="value">{crop.days_to_harvest || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <label>Growing Period</label>
                    <span className="value">{crop.growing_period} days</span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress"
                    style={{
                      width: `${Math.min(100, (crop.growing_period - crop.days_to_harvest) / crop.growing_period * 100)}%`
                    }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="upcoming-plantings">
          <h3>Upcoming Plantings</h3>
          <div className="plantings-list">
            {upcoming_plantings.map((planting, index) => (
              <motion.div
                key={index}
                className="planting-card"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="planting-info">
                  <h4>{planting.plot_name}</h4>
                  <p>{planting.crop}</p>
                </div>
                <div className="planting-date">
                  {new Date(planting.planned_date).toLocaleDateString()}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="task-schedule">
        <h3>Scheduled Tasks</h3>
        <div className="tasks-timeline">
          {scheduled_tasks.map((task, index) => (
            <motion.div
              key={task.id}
              className={`task-card ${task.priority}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="task-header">
                <h4>{task.type}</h4>
                <span className="priority-badge">{task.priority}</span>
              </div>
              <p>{task.description}</p>
              <div className="task-details">
                <div className="detail">
                  <label>Date</label>
                  <span className="value">{new Date(task.date).toLocaleDateString()}</span>
                </div>
                <div className="detail">
                  <label>Status</label>
                  <span className={`value ${task.status}`}>{task.status}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ResourceTracking = ({ data }) => {
  const { equipment, inventory, allocation, efficiency_metrics } = data;

  return (
    <div className="resource-tracking">
      <div className="efficiency-overview">
        <h3>Resource Efficiency</h3>
        <div className="efficiency-metrics">
          <div className="metric-card">
            <h4>Overall Efficiency</h4>
            <StatGauge
              value={efficiency_metrics.overall_efficiency}
              max={100}
              optimum={[70, 100]}
              size="large"
            />
          </div>
          <div className="metric-card">
            <h4>Equipment Utilization</h4>
            <StatGauge
              value={efficiency_metrics.equipment_utilization}
              max={100}
              optimum={[70, 100]}
            />
          </div>
          <div className="metric-card">
            <h4>Inventory Optimization</h4>
            <StatGauge
              value={efficiency_metrics.inventory_optimization}
              max={100}
              optimum={[70, 100]}
            />
          </div>
        </div>
      </div>

      <div className="equipment-status">
        <h3>Equipment Status</h3>
        <div className="equipment-grid">
          {equipment.map((eq) => (
            <motion.div
              key={eq.id}
              className={`equipment-card ${eq.status}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h4>{eq.name}</h4>
              <div className="equipment-info">
                <div className="info-item">
                  <label>Type</label>
                  <span className="value">{eq.type}</span>
                </div>
                <div className="info-item">
                  <label>Status</label>
                  <span className="value status">{eq.status}</span>
                </div>
                <div className="info-item">
                  <label>Location</label>
                  <span className="value">{eq.location}</span>
                </div>
              </div>
              <div className="maintenance-info">
                <label>Next Maintenance</label>
                <span className="value">
                  {eq.maintenance.days_until_next
                    ? `In ${eq.maintenance.days_until_next} days`
                    : 'Not scheduled'}
                </span>
              </div>
              <div className="utilization">
                <label>Utilization</label>
                <div className="progress-bar">
                  <div
                    className="progress"
                    style={{ width: `${eq.utilization.percentage}%` }}
                  />
                </div>
                <span>{Math.round(eq.utilization.percentage)}%</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="inventory-management">
        <h3>Inventory Levels</h3>
        <div className="inventory-grid">
          {inventory.map((item, index) => (
            <motion.div
              key={index}
              className={`inventory-card ${item.status}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="inventory-header">
                <h4>{item.name}</h4>
                <span className={`status-badge ${item.status}`}>
                  {item.status}
                </span>
              </div>
              <div className="inventory-details">
                <div className="quantity">
                  <span className="value">{item.quantity}</span>
                  <span className="unit">{item.unit}</span>
                </div>
                {item.reorder_needed && (
                  <div className="reorder-alert">Reorder Needed</div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FarmAnalysis = ({ forecast, costs }) => {
  return (
    <div className="farm-analysis">
      <div className="yield-forecast">
        <h3>Yield Forecast</h3>
        <div className="forecast-overview">
          <div className="total-forecast">
            <h4>Total Forecast Yield</h4>
            <div className="forecast-value">
              <span className="value">
                {Math.round(forecast.total_forecast_yield)}
              </span>
              <span className="unit">tonnes</span>
            </div>
            <div className="confidence">
              Confidence Score: {Math.round(forecast.average_confidence)}%
            </div>
          </div>
          <div className="forecast-chart">
            <Bar
              data={{
                labels: forecast.forecasts.map(f => f.plot_name),
                datasets: [{
                  label: 'Forecast Yield (tonnes)',
                  data: forecast.forecasts.map(f => f.forecast_yield),
                  backgroundColor: 'rgba(75, 192, 192, 0.6)'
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

        <div className="forecast-details">
          {forecast.forecasts.map((f, index) => (
            <motion.div
              key={index}
              className="forecast-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <h4>{f.plot_name}</h4>
              <div className="forecast-info">
                <div className="info-item">
                  <label>Crop</label>
                  <span className="value">{f.crop_type}</span>
                </div>
                <div className="info-item">
                  <label>Forecast Yield</label>
                  <span className="value">{Math.round(f.forecast_yield)} tonnes</span>
                </div>
                <div className="info-item">
                  <label>Confidence</label>
                  <span className="value">{Math.round(f.confidence_score)}%</span>
                </div>
              </div>
              <div className="impact-factors">
                <div className="factor">
                  <label>Weather Impact</label>
                  <StatGauge
                    value={f.factors.weather_impact * 100}
                    max={100}
                    optimum={[70, 100]}
                    size="small"
                  />
                </div>
                <div className="factor">
                  <label>Soil Health Impact</label>
                  <StatGauge
                    value={f.factors.soil_health_impact * 100}
                    max={100}
                    optimum={[70, 100]}
                    size="small"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="cost-analysis">
        <h3>Cost Analysis</h3>
        <div className="cost-overview">
          <div className="total-costs">
            <h4>Total Costs</h4>
            <div className="cost-value">
              <span className="currency">$</span>
              <span className="value">
                {Math.round(costs.total_costs).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="cost-metrics">
            <div className="metric">
              <label>ROI</label>
              <span className="value">{Math.round(costs.financial_metrics.roi)}%</span>
            </div>
            <div className="metric">
              <label>Profit Margin</label>
              <span className="value">{Math.round(costs.financial_metrics.profit_margin)}%</span>
            </div>
            <div className="metric">
              <label>Efficiency Score</label>
              <StatGauge
                value={costs.financial_metrics.cost_efficiency_score}
                max={100}
                optimum={[70, 100]}
              />
            </div>
          </div>
        </div>

        <div className="cost-breakdown">
          <h4>Cost Breakdown</h4>
          <div className="breakdown-chart">
            <Doughnut
              data={{
                labels: Object.keys(costs.costs_by_category),
                datasets: [{
                  data: Object.values(costs.costs_by_category),
                  backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF'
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

        <div className="monthly-trends">
          <h4>Monthly Cost Trends</h4>
          <div className="trend-chart">
            <Line
              data={{
                labels: costs.monthly_breakdown.map(m => m.month),
                datasets: [{
                  label: 'Monthly Costs',
                  data: costs.monthly_breakdown.map(m => m.total),
                  borderColor: 'rgb(75, 192, 192)',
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
    </div>
  );
};

export default FarmManagement;