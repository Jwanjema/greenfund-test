import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from '../api/axios';

const AIChat = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I can help with climate-smart advice.' },
  ]);
  const [input, setInput] = useState('');
  const [farmId, setFarmId] = useState(1);
  const [cropType, setCropType] = useState('Maize');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await axios.post('/ai/recommendations', { farm_id: farmId, crop_type: cropType });
      const lines = [
        ...(data?.recommendations || []),
        `Sustainability score: ${data?.sustainability_score ?? 'N/A'}`,
        `Carbon potential: ${data?.carbon_sequestration_potential ?? 'N/A'}`,
      ];
      const assistantMsg = { role: 'assistant', content: lines.join('\n') };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I had trouble reaching the AI service.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-chat">
      <div className="ai-chat-header">
        <span className="material-icons ai-chat-icon">smart_toy</span>
        <h3 className="ai-chat-title">AI Assistant</h3>
      </div>

      <div className="ai-chat-controls">
        <input
          type="number"
          min="1"
          value={farmId}
          onChange={(e) => setFarmId(Number(e.target.value))}
          className="ai-input ai-input-small"
          aria-label="Farm ID"
          placeholder="Farm ID"
        />
        <input
          type="text"
          value={cropType}
          onChange={(e) => setCropType(e.target.value)}
          className="ai-input"
          aria-label="Crop type"
          placeholder="Crop type"
        />
      </div>

      <div className="ai-chat-messages">
        {messages.map((m, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`ai-chat-message ${m.role === 'assistant' ? 'ai-assistant' : 'ai-user'}`}
          >
            <pre className="ai-chat-content">{m.content}</pre>
          </motion.div>
        ))}
      </div>

      <div className="ai-chat-input-row">
        <input
          aria-label="Chat message"
          className="ai-input ai-input-expand"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about crops, soil, water, emissions..."
        />
        <button onClick={sendMessage} disabled={loading} className="btn-primary ai-send-btn">
          {loading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
};

export default AIChat;