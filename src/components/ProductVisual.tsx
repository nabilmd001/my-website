import React, { useState } from 'react';
import { Camera, Cpu, HardDrive, Network, Phone, Router, Server, ShieldCheck, Wifi } from 'lucide-react';

interface ProductVisualProps {
  src?: string;
  alt: string;
  categoryName?: string;
  sku?: string;
  className?: string;
}

function getCategoryIcon(categoryName = '') {
  const lower = categoryName.toLowerCase();
  if (lower.includes('router')) return Router;
  if (lower.includes('switch')) return Network;
  if (lower.includes('access')) return Wifi;
  if (lower.includes('cctv') || lower.includes('camera')) return Camera;
  if (lower.includes('phone')) return Phone;
  if (lower.includes('storage')) return HardDrive;
  if (lower.includes('electronics') || lower.includes('ups')) return Server;
  if (lower.includes('accessor')) return Cpu;
  return ShieldCheck;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  src,
  alt,
  categoryName = 'Hardware',
  sku,
  className = 'w-full h-full object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  const Icon = getCategoryIcon(categoryName);

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F1F5F9] via-[#F7F9FC] to-[#E2E8F0] p-6 text-center select-none"
      role="img"
      aria-label={alt}
    >
      <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#10233F] mb-3">
        <Icon className="w-7 h-7 stroke-[1.6]" aria-hidden="true" />
      </div>
      <span className="text-xs font-medium text-[#10233F] tracking-tight">{categoryName}</span>
      {sku && <span className="text-[11px] font-mono text-slate-500 mt-1">{sku}</span>}
    </div>
  );
};
