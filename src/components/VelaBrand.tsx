import React, { useId } from 'react';

interface VelaIconProps {
  size?: number;
  className?: string;
  decorative?: boolean;
}

export const VelaIcon: React.FC<VelaIconProps> = ({
  size = 24,
  className = '',
  decorative = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const mainGradId = `vela-grad-main-${uid}`;
  const accentGradId = `vela-grad-accent-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'VELA'}
    >
      <rect width="32" height="32" rx="7" fill="#111522" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" stroke="#202534" strokeWidth="1" />
      <path d="M8 24 L16 7 L24 24 L16 21 Z" fill={`url(#${mainGradId})`} />
      <path d="M16 7 L24 24 L16 21 Z" fill={`url(#${accentGradId})`} opacity="0.9" />
      <line x1="16" y1="7" x2="16" y2="21" stroke="#F3F1FA" strokeWidth="0.75" strokeOpacity="0.4" />
      <defs>
        <linearGradient id={mainGradId} x1="8" y1="7" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5538FF" />
          <stop offset="1" stopColor="#30285F" />
        </linearGradient>
        <linearGradient id={accentGradId} x1="16" y1="7" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7168FF" />
          <stop offset="1" stopColor="#5538FF" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const VelaLogo: React.FC<{ className?: string; iconSize?: number }> = ({
  className = '',
  iconSize = 24,
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <VelaIcon size={iconSize} decorative />
      <span className="font-sans font-bold tracking-tight text-vela-text text-base">VELA</span>
    </span>
  );
};
