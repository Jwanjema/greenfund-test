import React, { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import LoadingScreen from './LoadingScreen';
import './DataVisualization.css';

const DataVisualization = ({ farmId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/visualization/${farmId}`);
        const result = await res.json();
        setData(result);
      } catch (err) {
        setError('Failed to load visualizations');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [farmId]);

  if (loading) return <LoadingScreen />;
  if (error) return <div className="error-message">{error}</div>;
  if (!data) return null;

  return (
    <div className="data-visualization">
      <h2>Farm Data Visualizations</h2>
      <div className="visualization-section">
        <h3>Interactive Soil Map</h3>
        {/* Soil map component would go here */}
      </div>
      <div className="visualization-section">
        <h3>Weather Pattern Visualization</h3>
        <Line
          data={data.weatherPattern}
          options={{ responsive: true, scales: { y: { beginAtZero: true } } }}
        />
      </div>
      <div className="visualization-section">
        <h3>Crop Growth Tracking</h3>
        <Bar
          data={data.cropGrowth}
          options={{ responsive: true, scales: { y: { beginAtZero: true } } }}
        />
      </div>
      <div className="visualization-section">
        <h3>Yield Predictions</h3>
        <Line
          data={data.yieldPredictions}
          options={{ responsive: true, scales: { y: { beginAtZero: true } } }}
        />
      </div>
      <div className="visualization-section">
        <h3>Environmental Impact Charts</h3>
        <Doughnut
          data={data.environmentalImpact}
          options={{ responsive: true, plugins: { legend: { position: 'right' } } }}
        />
      </div>
      <div className="visualization-section">
        <h3>Resource Usage Analytics</h3>
        <Bar
          data={data.resourceUsage}
          options={{ responsive: true, scales: { y: { beginAtZero: true } } }}
        />
      </div>
    </div>
  );
};

export default DataVisualization;
