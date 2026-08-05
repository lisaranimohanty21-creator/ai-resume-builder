import React from 'react';

const Skeleton = ({ className, ...props }) => {
  return (
    <div
      className={`animate-pulse rounded-md bg-gray-200 ${className}`}
      {...props}
    />
  );
};

const SkeletonText = ({ className, lines = 3, ...props }) => {
  return (
    <div className={`space-y-2 ${className}`} {...props}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-4"
          style={{ width: i === lines - 1 ? '70%' : '100%' }}
        />
      ))}
    </div>
  );
};

const SkeletonCard = ({ className, ...props }) => {
  return (
    <div className={`p-6 border border-gray-200 rounded-xl ${className}`} {...props}>
      <Skeleton className="h-6 w-3/4 mb-4" />
      <SkeletonText lines={2} />
    </div>
  );
};

const SkeletonAvatar = ({ className, size = 'md', ...props }) => {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  };
  return (
    <Skeleton className={`rounded-full ${sizes[size]} ${className}`} {...props} />
  );
};

export { Skeleton, SkeletonText, SkeletonCard, SkeletonAvatar };
