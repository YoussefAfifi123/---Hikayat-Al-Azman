import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-amber-950 text-amber-100 dark:bg-[#2A2018] dark:text-amber-200 border-b border-amber-800/60 px-4 py-2 text-xs text-center flex items-center justify-center gap-2"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>
        وضع عدم الاتصال نشط — القصص والتسجيلات التي فُتحت سابقاً تواصل العمل بسلاسة دون إنترنت.
      </span>
    </div>
  );
};
