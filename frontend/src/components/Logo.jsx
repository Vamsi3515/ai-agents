import React from 'react';

const Logo = ({ className = "w-12 h-12" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background circle with professional gradient */}
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#6366F1', stopOpacity: 1 }} />
          <stop offset="50%" style={{ stopColor: '#8B5CF6', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#10B981', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="45" fill="url(#logoGradient)" stroke="#E0E7FF" strokeWidth="2" />

      {/* Modern "M" design */}
      <path
        d="M25 70 L35 25 L45 55 L55 25 L65 55 L75 25 L85 70"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Geometric accents */}
      <rect x="32" y="35" width="6" height="6" fill="#FFFFFF" transform="rotate(45 35 38)" />
      <rect x="62" y="35" width="6" height="6" fill="#FFFFFF" transform="rotate(45 65 38)" />

      {/* Center accent */}
      <circle cx="50" cy="50" r="3" fill="#FFFFFF" />
    </svg>
  );
};

export default Logo;