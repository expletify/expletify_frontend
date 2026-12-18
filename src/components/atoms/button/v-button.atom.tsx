import { Loader } from '../../molecules';
import React, { ReactNode } from 'react';

export type VButtonProps = DefaultProps & {
  label?: string;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary' | 'positive' | 'negative' | 'link';
  size?: 'sm' | 'md';
  isLoading?: boolean;
  disabled?: boolean;
  children: ReactNode;
  onClick?: () => void;
};

function VButton({
  label,
  type = 'button',
  size = 'md',
  variant = 'primary',
  isLoading = false,
  disabled = false,
  className = '',
  children,
  onClick,
}: VButtonProps) {
  const defaultStyle = `w-full relative inline-block rounded-md font-semibold cursor-pointer`;

  const baseVariantClass = {
    primary: 'border hover:text-theme-on-primary-hover hover:bg-theme-primary-hover',
    secondary: 'border hover:text-theme-on-secondary-hover hover:bg-theme-secondary-hover',
    positive: 'border hover:text-theme-on-positive-hover hover:bg-theme-positive-hover',
    negative: 'border hover:text-theme-on-negative-hover hover:bg-theme-negative-hover',
    link: '',
  };

  const disabledClass = disabled
    ? {
      primary:
        'opacity-90 bg-theme-primary-disabled border-theme-primary text-theme-on-primary-disabled',
      secondary:
        'opacity-90 bg-theme-secondary-disabled border-theme-secondary-disabled text-theme-on-secondary-disabled',
      positive:
        'opacity-90 bg-theme-positive-disabled border-theme-positive-disabled text-theme-on-positive-disabled',
      negative:
        'opacity-90 bg-theme-negative-disabled border-theme-negative-disabled text-theme-on-negative-disabled',
      link: 'w-fit pl-0 text-theme-on-secondary-disabled ',
    }
    : {
      primary: 'bg-theme-primary border-theme-primary text-theme-on-primary',
      secondary: 'bg-theme-secondary border-theme-primary text-theme-on-secondary',
      positive: 'bg-theme-positive border-theme-primary text-theme-on-positive',
      negative: 'bg-theme-negative border-theme-primary text-theme-on-negative',
      link: 'w-fit pl-0 text-theme-on-secondary',
    };

  const variantClass = `${baseVariantClass[variant]} ${disabledClass[variant]}`;

  const sizeClass = {
    sm: 'px-4 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
  }[size];

  return (
    <button
      type={type}
      className={`${defaultStyle} ${variantClass} ${sizeClass} ${isLoading ? 'cursor-wait' : ''} ${className}`}
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {/* Label always stays in the layout so the button keeps its exact size.
          While loading it is hidden and the spinner is overlaid on top. */}
      <span className={isLoading ? 'invisible' : ''}>{label || children}</span>

      {isLoading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Loader type="local" size="xs" text="" />
        </span>
      )}
    </button>
  );
}

export { VButton };