import React from 'react';
import { cn } from '@/lib/utils';

const Badge = ({ className, variant = 'default', children, ...props }) => {
  const baseStyles = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors';
  
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    secondary: 'bg-gray-100 text-gray-800',
    outline: 'border border-gray-300 bg-transparent text-gray-700 hover:bg-gray-50',
    destructive: 'bg-red-100 text-red-800 hover:bg-red-200',
    success: 'bg-green-100 text-green-800 hover:bg-green-200',
    warning: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
    info: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
  };

  return (
    <span 
      className={cn(baseStyles, variants[variant], className)} 
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;