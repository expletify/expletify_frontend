import { Icon } from '@components/atoms';
import { ReactNode } from 'react';
import { IconType } from 'react-icons';

type IConWithLabelProps = DefaultProps & {
  icon: IconType;
  size?: number;
  color?: string;
  label?: ReactNode;
  onClick?: () => void;
  labelClasses?: ClassName;
};

function IConWithLabel({
  icon,
  size = 24,
  color = 'text-skin-theme',
  label,
  onClick,
  className = '',
  labelClasses,
}: IConWithLabelProps) {
  return (
    <div className="flex flex-row justify-center items-center gap-1 cursor-pointer" onClick={onClick}>
      <Icon icon={icon} size={size} color={color} className={className} />
      <p className={labelClasses}>{label}</p>
    </div>
  );
}

export { IConWithLabel };
