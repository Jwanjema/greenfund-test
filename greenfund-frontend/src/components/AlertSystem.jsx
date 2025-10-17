import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import LoadingScreen from './LoadingScreen';
import './AlertSystem.css';

const AlertSystem = ({ farmId }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/alerts/${farmId}`);
        const data = await res.json();
        setAlerts(data);
      } catch (err) {
        setError('Failed to load alerts');
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, [farmId]);

  if (loading) return <LoadingScreen />;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="alert-system">
      <h2>Smart Agricultural Alerts</h2>
      <div className="alerts-list">
        {alerts.length === 0 ? (
          <div className="no-alerts">No alerts at this time.</div>
        ) : (
          alerts.map((alert, idx) => (
            <motion.div
              key={idx}
              className={`alert-card ${alert.type}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <h4>{alert.title}</h4>
              <p>{alert.message}</p>
              <div className="alert-meta">
                <span>{alert.date}</span>
                <span className="alert-type">{alert.type}</span>
              </div>
              {alert.recommendations && (
                <ul className="alert-recommendations">
                  {alert.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertSystem;
