import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({ value, size = 148, label }) => {
  const { count, cells } = useMemo(() => {
    try {
      const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
      const modules = qr.modules;
      const n = modules.size;
      const darkCells: { x: number; y: number }[] = [];
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (modules.get(x, y)) {
            darkCells.push({ x, y });
          }
        }
      }
      return { count: n, cells: darkCells };
    } catch {
      return { count: 21, cells: [] };
    }
  }, [value]);

  const quietZone = 2;
  const viewSize = count + quietZone * 2;

  return (
    <div className="inline-flex flex-col items-center gap-1.5 rounded-xl bg-white p-2.5 shadow-md">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        role="img"
        aria-label={label || 'Room Join QR Code'}
        shapeRendering="crispEdges"
      >
        <rect width={viewSize} height={viewSize} fill="#FFFFFF" />
        {cells.map((c) => (
          <rect
            key={`${c.x}-${c.y}`}
            x={c.x + quietZone}
            y={c.y + quietZone}
            width={1}
            height={1}
            fill="#060D1C"
          />
        ))}
      </svg>
      {label && (
        <span className="font-mono-num text-[10px] font-bold tracking-wider text-[#060D1C]">
          {label}
        </span>
      )}
    </div>
  );
};
