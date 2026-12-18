import React, { useState } from 'react';
import { Icon, Input, InputProps } from '@components/atoms';
import { IconType } from 'react-icons';
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';

type LabelledInputProps = DefaultProps &
  InputProps & {
    icon: IconType;
    iconSize?: number;
    wrapperClasses?: ClassName;
    iconClasses?: ClassName;
    inputClasses?: ClassName;
  };

function IConInput({
  type,
  name,
  value,
  placeholder,
  disabled,
  wrapperClasses = '',
  icon,
  iconSize = 16,
  iconClasses,
  inputClasses,
  onChange,
}: LabelledInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`relative flex items-center ${wrapperClasses}`}>
      <Icon
        icon={icon}
        size={iconSize}
        className={`absolute left-0 flex items-center mx-2 pointer-events-none ${iconClasses}`}
      />
      <Input
        type={effectiveType}
        name={name}
        className={`pl-10 ${isPassword ? 'pr-11' : ''} ${inputClasses}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder ? ` ${placeholder}` : ''}
        disabled={disabled}
      />
      {isPassword && (
        <button
          type="button"
          className="absolute right-3 flex items-center text-gray-500 hover:text-gray-700 focus:outline-none cursor-pointer"
          onClick={() => setShowPassword((prev) => !prev)}
          tabIndex={-1}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <IoEyeOffOutline size={20} /> : <IoEyeOutline size={20} />}
        </button>
      )}
    </div>
  );
}

export { IConInput };
