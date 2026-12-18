import React, { useState, useEffect } from 'react';
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';

export type VInputFieldTypes = 'text' | 'email' | 'password' | 'number' | 'checkbox' | 'radio' | 'hidden' | 'date';

export type VInputProps = DefaultProps & {
  type?: VInputFieldTypes;
  name: string;
  value?: string | number | readonly string[];
  placeholder?: string;
  checked?: boolean;
  required?: boolean;
  disabled?: boolean;
  onChange: (value: string, originalEvent?: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  errorMessage?: string; // Error message to display
  helpText?: string; // Help text displayed when there's no error
  regexPatterns?: { pattern: string; message: string }[]; // Array of regex patterns and corresponding messages
};

export function VInput({
  type = 'text',
  name,
  value = '',
  placeholder = '',
  checked = false,
  disabled = false,
  className = '',
  onChange,
  errorMessage,
  helpText,
  required = false,
  regexPatterns = [],
}: VInputProps) {
  const [inputValue, setInputValue] = useState<string | number | readonly string[]>(value || '');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  // Validate input value based on regex patterns
  useEffect(() => {
    if (touched && required && (!inputValue || inputValue === '')) {
      setValidationError(`${name} is required`);
    } else {
      const patternValidation = regexPatterns.find(({ pattern }) => !new RegExp(pattern).test(String(inputValue)));

      if (patternValidation) {
        setValidationError(patternValidation.message); // Show the first matching error message
      } else {
        setValidationError(null); // Clear any errors if validation passes
      }
    }
  }, [name, inputValue, required, regexPatterns, touched]);

  // handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const currentValue = e.target.value;
    setInputValue(currentValue);
    setTouched(true); // Mark as touched
    onChange(currentValue, e);
  };

  // Conditional classes for error handling
  const defaultClasses = `w-full text-md border rounded-lg px-5 py-2.5 focus:ring-2`;
  const disabledClasses = `${disabled ? 'border-theme-disabled bg-theme-disabled' : 'border-theme'}`;
  const errorClasses = `${validationError || errorMessage ? 'border-theme-negative focus:border-theme-negative' : 'border-theme'}`;

  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="flex flex-col">
      <div className="relative flex items-center w-full">
        <input
          name={name}
          type={effectiveType}
          className={`${defaultClasses} ${disabledClasses} ${errorClasses} ${isPassword ? 'pr-11' : ''} ${className}`}
          value={inputValue}
          placeholder={placeholder}
          checked={checked}
          disabled={disabled}
          onChange={handleChange}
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
      {/* Display help text if no error */}
      {!(validationError || errorMessage) && helpText && <p className="text-theme-primary text-s mt-1">{helpText}</p>}
      {/* Display error message if there's a validation error */}
      {(validationError || errorMessage) && (
        <p className="text-theme-negative text-sm mt-1">{validationError || errorMessage}</p>
      )}
    </div>
  );
}
