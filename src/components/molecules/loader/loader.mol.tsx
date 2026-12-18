import React from 'react';

export type LoaderProps = {
  type?: 'global' | 'local' | 'page';
  text?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  bubbleClasses?: string;
  wrapperClasses?: string;
};

export function Loader({
  type = 'page',
  text = 'Loading...',
  size = 'md',
  className = '',
  wrapperClasses = '',
}: LoaderProps) {
  const sizeMap = {
    xs: {
      logo: 'w-2.5 h-2.5',
      ring: 'w-5 h-5 border-2',
      text: 'text-xs',
    },
    sm: {
      logo: 'w-6 h-6',
      ring: 'w-11 h-11 border-2',
      text: 'text-xs',
    },
    md: {
      logo: 'w-9 h-9',
      ring: 'w-16 h-16 border-[2.5px]',
      text: 'text-xs sm:text-sm',
    },
    lg: {
      logo: 'w-12 h-12',
      ring: 'w-20 h-20 border-[3px]',
      text: 'text-sm sm:text-base',
    },
  }[size];

  // Local loaders without text (e.g. inside buttons) get no padding,
  // so they never push the parent element's size.
  const padding = type === 'local' && !text ? 'p-0' : 'p-6';

  const loaderBody = (
    <div
      className={`flex flex-col items-center justify-center select-none ${padding} ${className} ${wrapperClasses}`}
    >
      {/* Expletify "E" Logo with circular spinning gradient ring */}
      <div className="relative flex items-center justify-center">
        {/* Outer brand blue spinner ring */}
        <div
          className={`${sizeMap.ring} rounded-full border-blue-100/80 border-t-[#1E5EFF] border-r-[#3D97F4] animate-spin`}
        />

        {/* Center Expletify "E" logo with gentle pulse */}
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src="/logo.svg"
            alt="Expletify"
            className={`${sizeMap.logo} object-contain animate-pulse pointer-events-none`}
          />
        </div>
      </div>

      {/* Optional loading text message */}
      {text && (
        <p
          className={`mt-4 font-semibold text-slate-600 tracking-tight animate-pulse ${sizeMap.text}`}
        >
          {text}
        </p>
      )}
    </div>
  );

  if (type === 'global') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-2xl p-6 shadow-2xl border border-slate-100">
          {loaderBody}
        </div>
      </div>
    );
  }

  if (type === 'page') {
    return (
      <div className="w-full min-h-[420px] flex-1 flex items-center justify-center">
        {loaderBody}
      </div>
    );
  }

  // local
  return loaderBody;
}

export default Loader;