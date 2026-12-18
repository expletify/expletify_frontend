import React, { ReactNode } from 'react';

export type TextProps = DefaultProps & {
  size?: 'small' | 'medium' | 'large';
  weight?: 'bold' | 'normal';
  children: ReactNode;
};

export function Text({ size = 'medium', weight = 'normal', className = '', children }: TextProps) {
  const textClasses = `text-skin-theme text-${size} font-${weight} ${className}`;
  return <p className={textClasses}>{children}</p>;
}
