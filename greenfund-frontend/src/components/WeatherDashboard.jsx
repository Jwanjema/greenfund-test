import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WiDaySunny, WiRain, WiCloud, WiThermometer } from 'react-icons/wi';
import WEATHER_API from '../api/weather';
import LoadingScreen from './LoadingScreen';
import StatGauge from './StatGauge';
import './WeatherDashboard.css';

const WeatherDashboard = ({ farmId }) => {
  const [weatherData, setWeatherData] = useState(null);
  const [activeTab, setActiveTab] = useState('current');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        setLoading(true);
        const [current, forecast, conditions] = await Promise.all([
          WEATHER_API.getCurrentWeather(farmId),
          WEATHER_API.getForecast(farmId),
          WEATHER_API.getAgriculturalConditions(farmId)
        ]);

        setWeatherData({
          current,
          forecast,
          conditions
        });
      } catch (err) {
        setError('Failed to load weather data');
        console.error('Weather data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, [farmId]);

  if (loading) return <LoadingScreen />;
  if (error) return <div className="error-message">{error}</div>;
  if (!weatherData) return null;

  const getWeatherIcon = (conditions) => {
    if (conditions.includes('rain')) return <WiRain className="weather-icon" />;
    if (conditions.includes('cloud')) return <WiCloud className="weather-icon" />;
    return <WiDaySunny className="weather-icon" />;
  };

  return (
    <div className="weather-dashboard">
      <div className="weather-tabs">
        <button
          className={`tab ${activeTab === 'current' ? 'active' : ''}`}
          onClick={() => setActiveTab('current')}
        >
          Current
        </button>
        <button
          className={`tab ${activeTab === 'forecast' ? 'active' : ''}`}
          onClick={() => setActiveTab('forecast')}
        >
          Forecast
        </button>
        <button
          className={`tab ${activeTab === 'agricultural' ? 'active' : ''}`}
          onClick={() => setActiveTab('agricultural')}
        >
          Agricultural
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="weather-content"
        >
          {activeTab === 'current' && (
            <CurrentWeather data={weatherData.current} />
          )}
          {activeTab === 'forecast' && (
            <WeatherForecast data={weatherData.forecast} />
          )}
          {activeTab === 'agricultural' && (
            <AgriculturalConditions data={weatherData.conditions} />
          )}
        </motion.div>
      </AnimatePresence>

      <WeatherAlerts alerts={weatherData.current.alerts} />
    </div>
  );
};

const CurrentWeather = ({ data }) => {
  const { current_conditions: conditions } = data;

  return (
    <div className="current-weather">
      <div className="main-stats">
        <div className="temperature">
          <WiThermometer className="temp-icon" />
          <span className="temp-value">{conditions.temperature}°C</span>
        </div>
        <div className="conditions">
          {getWeatherIcon(conditions.description)}
          <span className="conditions-text">{conditions.description}</span>
        </div>
      </div>

      <div className="detail-stats">
        <StatGauge
          label="Humidity"
          value={conditions.humidity}
          unit="%"
          max={100}
          optimum={[40, 70]}
        />
        <StatGauge
          label="Wind Speed"
          value={conditions.wind_speed}
          unit="m/s"
          max={20}
          optimum={[0, 10]}
        />
        <StatGauge
          label="UV Index"
          value={conditions.uv_index}
          max={11}
          optimum={[0, 5]}
        />
      </div>

      <div className="soil-conditions">
        <h3>Soil Conditions</h3>
        <div className="soil-stats">
          <StatGauge
            label="Soil Temperature"
            value={conditions.soil_temperature}
            unit="°C"
            max={40}
            optimum={[15, 25]}
          />
          <StatGauge
            label="Soil Moisture"
            value={conditions.soil_moisture * 100}
            unit="%"
            max={100}
            optimum={[20, 40]}
          />
        </div>
      </div>
    </div>
  );
};

const WeatherForecast = ({ data }) => {
  const { daily_forecast: forecast } = data;

  return (
    <div className="weather-forecast">
      <div className="forecast-summary">
        <h3>7-Day Forecast</h3>
        <p>{data.summary}</p>
      </div>

      <div className="forecast-days">
        {forecast.map((day, index) => (
          <motion.div
            key={day.date}
            className="forecast-day"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="date">
              {new Date(day.date).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric'
              })}
            </div>
            {getWeatherIcon(day.weather_description)}
            <div className="temps">
              <span className="high">{Math.round(day.temp_high)}°</span>
              <span className="low">{Math.round(day.temp_low)}°</span>
            </div>
            <div className="precip">
              {day.precipitation_chance}% rain
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const AgriculturalConditions = ({ data }) => {
  const {
    growing_conditions: conditions,
    agricultural_metrics: metrics
  } = data;

  return (
    <div className="agricultural-conditions">
      <div className="growing-scores">
        <h3>Growing Conditions</h3>
        <StatGauge
          label="Overall Score"
          value={conditions.overall_score}
          max={100}
          optimum={[70, 100]}
          size="large"
        />
        <div className="sub-scores">
          <StatGauge
            label="Temperature"
            value={conditions.temperature_assessment.score}
            max={100}
            optimum={[70, 100]}
          />
          <StatGauge
            label="Moisture"
            value={conditions.moisture_assessment.score}
            max={100}
            optimum={[70, 100]}
          />
        </div>
      </div>

      <div className="agricultural-metrics">
        <h3>Agricultural Metrics</h3>
        <div className="metrics-grid">
          <div className="metric">
            <label>Growing Degree Days</label>
            <span className="value">{metrics.growing_degree_days}</span>
          </div>
          <div className="metric">
            <label>Frost Risk</label>
            <span className={`value risk ${metrics.frost_risk}`}>
              {metrics.frost_risk}
            </span>
          </div>
          <div className="metric">
            <label>Drought Index</label>
            <StatGauge
              value={metrics.drought_index * 100}
              max={100}
              optimum={[0, 30]}
              showLabel={false}
            />
          </div>
          <div className="metric">
            <label>Evapotranspiration</label>
            <span className="value">{metrics.evapotranspiration} mm</span>
          </div>
        </div>
      </div>

      <div className="recommendations">
        <h3>Recommendations</h3>
        {conditions.temperature_assessment.recommendations.map((rec, i) => (
          <motion.div
            key={i}
            className="recommendation"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            {rec}
          </motion.div>
        ))}
        {conditions.moisture_assessment.recommendations.map((rec, i) => (
          <motion.div
            key={`m${i}`}
            className="recommendation"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: (i + 3) * 0.1 }}
          >
            {rec}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const WeatherAlerts = ({ alerts }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="weather-alerts">
      <h3>Weather Alerts</h3>
      <div className="alerts-list">
        {alerts.map((alert, index) => (
          <motion.div
            key={index}
            className={`alert ${alert.severity}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <h4>{alert.message}</h4>
            <ul>
              {alert.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default WeatherDashboard;