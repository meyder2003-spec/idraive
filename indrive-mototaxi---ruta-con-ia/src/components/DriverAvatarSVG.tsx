import React from 'react';

interface AvatarProps {
  variant: 'carlos' | 'pedro' | 'camila' | 'rosa' | 'marco';
  highContrast?: boolean;
  size?: number;
}

export const DriverAvatarSVG: React.FC<AvatarProps> = ({
  variant,
  highContrast = false,
  size = 48,
}) => {
  const palette = {
    carlos: { bg: '#D1FAE5', skin: '#C68642', hair: '#1E293B', shirt: '#157347', accent: '#A3E635' },
    pedro: { bg: '#FEF3C7', skin: '#B5743C', hair: '#CBD5E1', shirt: '#0B3B24', accent: '#F59E0B' },
    camila: { bg: '#E0F2FE', skin: '#D49A6A', hair: '#291D16', shirt: '#0B3B24', accent: '#A3E635' },
    rosa: { bg: '#EDE9FE', skin: '#C98E5B', hair: '#334155', shirt: '#157347', accent: '#FFD700' },
    marco: { bg: '#DCFCE7', skin: '#C28450', hair: '#1E293B', shirt: '#0B3B24', accent: '#A3E635' },
  }[variant];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0 rounded-full"
    >
      <circle
        cx="32"
        cy="32"
        r="31"
        fill={highContrast ? '#111111' : palette.bg}
        stroke={highContrast ? '#FFD700' : '#157347'}
        strokeWidth="2"
      />
      {/* Shirt */}
      <path
        d="M14 58C15.5 46.5 22.5 42 32 42C41.5 42 48.5 46.5 50 58"
        fill={highContrast ? '#222222' : palette.shirt}
        stroke={highContrast ? '#FFFFFF' : 'none'}
        strokeWidth="1.5"
      />
      {/* Collar accent */}
      <path d="M27 42L32 48L37 42" stroke={palette.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Neck & Head */}
      <rect x="28" y="34" width="8" height="9" rx="4" fill={palette.skin} />
      <circle cx="32" cy="26" r="11" fill={palette.skin} />
      {/* Hair */}
      {variant === 'camila' || variant === 'rosa' ? (
        <path
          d="M20 26C20 17.5 25 13 32 13C39 13 44 17.5 44 26C44 22 40 19 32 19C24 19 20 22 20 26Z"
          fill={palette.hair}
        />
      ) : (
        <path
          d="M21 24C21 17 25.8 14 32 14C38.2 14 43 17 43 24C40.5 20.5 36.5 19.5 32 19.5C27.5 19.5 23.5 20.5 21 24Z"
          fill={palette.hair}
        />
      )}
      {/* Eyes */}
      <circle cx="28" cy="26" r="1.4" fill="#0F172A" />
      <circle cx="36" cy="26" r="1.4" fill="#0F172A" />
      {/* Glasses for Rosa */}
      {variant === 'rosa' && (
        <g stroke={highContrast ? '#FFD700' : '#0B3B24'} strokeWidth="1.4">
          <rect x="24.5" y="23.5" width="6.5" height="5" rx="1.5" fill="none" />
          <rect x="33" y="23.5" width="6.5" height="5" rx="1.5" fill="none" />
          <line x1="31" y1="26" x2="33" y2="26" />
        </g>
      )}
      {/* Warm smile */}
      <path d="M28.5 30.5C29.8 32 34.2 32 35.5 30.5" stroke="#451A03" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};
