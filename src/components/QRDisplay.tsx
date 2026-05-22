'use client';

import QRCode from 'react-qr-code';

interface QRDisplayProps {
  value: string;
  size?: number;
  className?: string;
}

export default function QRDisplay({ value, size = 140, className = '' }: QRDisplayProps) {
  return (
    <div className={`bg-white rounded-xl p-3 inline-block ${className}`}>
      <QRCode
        value={value || 'placeholder'}
        size={size}
        bgColor="#ffffff"
        fgColor="#0f172a"
        level="M"
      />
    </div>
  );
}
