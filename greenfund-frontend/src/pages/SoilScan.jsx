import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from '../api/axios';
import SoilScanCard from '../components/SoilScanCard';
import SoilImageAnalyzer from '../components/SoilImageAnalyzer';
import SoilAnalysisResults from '../components/SoilAnalysisResults';
import AIChat from '../components/AIChat';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const SoilScan = () => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ field_name: '', moisture: '', ph: '', nitrogen: '', phosphorus: '' });
  const [analysisResults, setAnalysisResults] = useState(null);
  const [showAnalyzer, setShowAnalyzer] = useState(false);

  const fetchScans = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/soil-scans');
      setScans(data?.items || []);
    } catch (e) {
      // Fallback demo data
      setScans([
        { id: 1, field_name: 'North Field', date: new Date().toISOString(), moisture: 22, ph: 6.5, nitrogen: 18, phosphorus: 12, recommendation: 'Add compost to improve soil organic matter.' },
        { id: 2, field_name: 'South Field', date: new Date().toISOString(), moisture: 18, ph: 7.1, nitrogen: 12, phosphorus: 9 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchScans(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submitScan = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/soil-scans', form);
      setForm({ field_name: '', moisture: '', ph: '', nitrogen: '', phosphorus: '' });
      fetchScans();
    } catch (e) {
      setError('Could not submit scan. Check inputs and try again.');
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="fade-in">
          <div className="page-header">
            <div>
              <h1 className="page-title">Soil Analysis</h1>
              <p className="page-description">
                Upload soil images or enter manual measurements for AI-powered analysis
              </p>
            </div>
            <button 
              className="btn btn--primary"
              onClick={() => setShowAnalyzer(!showAnalyzer)}
            >
              {showAnalyzer ? 'View History' : 'New Analysis'}
            </button>
          </div>

          {showAnalyzer ? (
            <div className="content-grid">
              {/* Left column - Image upload */}
              <div className="content-column">
                <div className="panel">
                  <h2 className="panel-title">Soil Image Analysis</h2>
                  <p className="panel-description">
                    Take a clear photo of your soil sample and upload it here. 
                    Our AI will analyze its composition and health.
                  </p>
                  <SoilImageAnalyzer 
                    onAnalysisComplete={(results) => {
                      setAnalysisResults(results);
                      fetchScans(); // Refresh the scan history
                    }} 
                  />
                </div>
              </div>

              {/* Right column - Results */}
              <div className="content-column">
                {analysisResults ? (
                  <SoilAnalysisResults analysis={analysisResults} />
                ) : (
                  <div className="empty-state">
                    <span className="material-symbols-outlined">science</span>
                    <h3>No Analysis Yet</h3>
                    <p>
                      Upload a soil image to get detailed analysis and recommendations
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="farm-list">
              <div className="farm-list__header">
                <h2 className="farm-list__title">Analysis History</h2>
              </div>
              <table className="farm-list__table">
                <thead>
                  <tr>
                    <th>Field Name</th>
                    <th>Date</th>
                    <th>Moisture</th>
                    <th>pH</th>
                    <th>Nitrogen</th>
                    <th>Phosphorus</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="7" className="text-center">Loading...</td></tr>
                  ) : scans.length === 0 ? (
                    <tr><td colSpan="7" className="text-center">No scans found.</td></tr>
                  ) : (
                    scans.map((scan) => (
                      <tr key={scan.id}>
                        <td>{scan.field_name}</td>
                        <td>{new Date(scan.date).toLocaleDateString()}</td>
                        <td>{scan.moisture}%</td>
                        <td>{scan.ph}</td>
                        <td>{scan.nitrogen} ppm</td>
                        <td>{scan.phosphorus} ppm</td>
                        <td>
                          <button 
                            className="btn btn--secondary"
                            onClick={() => {
                              setAnalysisResults(scan);
                              setShowAnalyzer(true);
                            }}
                          >
                            View Report
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default SoilScan;