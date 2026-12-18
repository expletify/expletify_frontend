import React from 'react';
import { Icon } from '@components/atoms';
import { IconType } from 'react-icons';

interface TicketStatusProps {
  icon: IconType;
  size: number;
  iconclasses: string;
  label: string;
  count: number;
}

function TicketStatusDetails({ icon, size, iconclasses, label, count }: TicketStatusProps) {
  return (
    <div className="min-w-64 flex flex-row items-center justify-between shadow-sm p-4 bg-gray-100 rounded">
      <div className="flex flex-row justify-center items-center gap-2">
        <Icon icon={icon} size={size} className={iconclasses} />
        <label className="text-skin-theme text-sm font-medium overflow-hidden">{label}</label>
      </div>
      <label className="text-skin-theme text-sm font-medium">{count}</label>
    </div>
  );
}

export { TicketStatusDetails };
