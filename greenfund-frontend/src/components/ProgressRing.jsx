import React from 'react';

const ProgressRing = ({
  value = 65,
  size = 120,
  strokeWidth = 12,
  color = 'primary',
  label = 'Sustainability',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;

  const ringColorClass = color === 'accent' ? 'text-accent' : 'text-primary';

  return (
    <div className="progress-ring">
      <svg width={size} height={size} className={`progress-svg ${ringColorClass}`}>
        <circle
          stroke="#e5e7eb"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className="transition-all duration-500 ease-out"
          stroke={"currentColor"}
          strokeLinecap="round"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
          style={{
            strokeDasharray: `${circumference} ${circumference}`,
            strokeDashoffset: offset,
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%'
          }}
        />
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="progress-label">
          {clamped}%
        </text>
      </svg>
      <div className="progress-label-text">{label}</div>
    </div>
  );
};

export default ProgressRing;