import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import LoadingScreen from './LoadingScreen';
import './KnowledgePlatform.css';

const KnowledgePlatform = () => {
  const [activeTab, setActiveTab] = useState('expert');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [expert, stories, practices, tips, guides, forum] = await Promise.all([
          fetch('/api/knowledge/expert').then(res => res.json()),
          fetch('/api/knowledge/stories').then(res => res.json()),
          fetch('/api/knowledge/practices').then(res => res.json()),
          fetch('/api/knowledge/tips').then(res => res.json()),
          fetch('/api/knowledge/guides').then(res => res.json()),
          fetch('/api/knowledge/forum').then(res => res.json())
        ]);
        setData({ expert, stories, practices, tips, guides, forum });
      } catch (err) {
        setError('Failed to load knowledge base');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingScreen />;
  if (error) return <div className="error-message">{error}</div>;
  if (!data) return null;

  return (
    <div className="knowledge-platform">
      <div className="platform-tabs">
        <button className={`tab ${activeTab === 'expert' ? 'active' : ''}`} onClick={() => setActiveTab('expert')}>Expert Advice</button>
        <button className={`tab ${activeTab === 'stories' ? 'active' : ''}`} onClick={() => setActiveTab('stories')}>Success Stories</button>
        <button className={`tab ${activeTab === 'practices' ? 'active' : ''}`} onClick={() => setActiveTab('practices')}>Best Practices</button>
        <button className={`tab ${activeTab === 'tips' ? 'active' : ''}`} onClick={() => setActiveTab('tips')}>Local Tips</button>
        <button className={`tab ${activeTab === 'guides' ? 'active' : ''}`} onClick={() => setActiveTab('guides')}>Seasonal Guides</button>
        <button className={`tab ${activeTab === 'forum' ? 'active' : ''}`} onClick={() => setActiveTab('forum')}>Forum</button>
      </div>
      <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="platform-content">
        {activeTab === 'expert' && <ExpertAdvice data={data.expert} />}
        {activeTab === 'stories' && <SuccessStories data={data.stories} />}
        {activeTab === 'practices' && <BestPractices data={data.practices} />}
        {activeTab === 'tips' && <LocalTips data={data.tips} />}
        {activeTab === 'guides' && <SeasonalGuides data={data.guides} />}
        {activeTab === 'forum' && <Forum data={data.forum} />}
      </motion.div>
    </div>
  );
};

const ExpertAdvice = ({ data }) => (
  <div className="expert-advice">
    <h3>Expert Advice</h3>
    <ul>{data.map((advice, i) => <li key={i}>{advice}</li>)}</ul>
  </div>
);

const SuccessStories = ({ data }) => (
  <div className="success-stories">
    <h3>Community Success Stories</h3>
    <ul>{data.map((story, i) => <li key={i}>{story}</li>)}</ul>
  </div>
);

const BestPractices = ({ data }) => (
  <div className="best-practices">
    <h3>Best Practices Library</h3>
    <ul>{data.map((practice, i) => <li key={i}>{practice}</li>)}</ul>
  </div>
);

const LocalTips = ({ data }) => (
  <div className="local-tips">
    <h3>Local Farming Tips</h3>
    <ul>{data.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
  </div>
);

const SeasonalGuides = ({ data }) => (
  <div className="seasonal-guides">
    <h3>Seasonal Guides</h3>
    <ul>{data.map((guide, i) => <li key={i}>{guide}</li>)}</ul>
  </div>
);

const Forum = ({ data }) => (
  <div className="forum">
    <h3>Problem-Solving Forum</h3>
    <ul>{data.map((post, i) => <li key={i}>{post}</li>)}</ul>
  </div>
);

export default KnowledgePlatform;
