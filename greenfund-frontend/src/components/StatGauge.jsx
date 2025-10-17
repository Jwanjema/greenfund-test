import React from 'react';

const StatGauge = ({
  value = 50,
  label = 'Emission Goal Progress',
  color = 'primary', // 'primary' | 'accent' | 'secondary'
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const fillClass =
    color === 'accent' ? 'bg-accent' : color === 'secondary' ? 'bg-secondary' : 'bg-primary';

  return (
    <div className="stat-gauge">
      <div className="stat-gauge-head">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{clamped}%</span>
      </div>
      <div className="stat-track">
        <div
          className={`stat-fill ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};

export default StatGauge;