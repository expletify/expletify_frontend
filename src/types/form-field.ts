import { InputFieldTypes } from '@components/atoms';
import { ReactNode } from 'react';
import { IconType } from 'react-icons';
export type FormFieldData = { [key: string]: string | number | boolean | Date | string[] };

export type FormGroup = {
  label?: string;
  type: 'group';
  fields: FormField[];
};

export type FormField = {
  name: string;
  value?: string | boolean | number;
  fieldWith?: 'label' | 'icon';
  label: ReactNode;
  icon?: IconType;
  type: InputFieldTypes | 'select' | 'text-area' | 'list' | 'custom';
  customContent?: ReactNode; // for custom type
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  textAreaRows?: number;
  validate?: (value: string | boolean | number | Date | string[]) => string | undefined;

  inputProps?: {
    accept: string;
  };

  onChange?: (value: string | boolean) => void;
};

export type FormFieldGen<T> = {
  name: keyof T;
  value?: string | boolean | number;
  fieldWith?: 'label' | 'icon';
  label: ReactNode;
  icon?: IconType;
  type: InputFieldTypes | 'select' | 'text-area' | 'custom';
  customContent?: ReactNode; // for custom type
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  validate?: (value: string | boolean | number | Date) => string | undefined;
};

export type FormFields = FormField | FormGroup;
