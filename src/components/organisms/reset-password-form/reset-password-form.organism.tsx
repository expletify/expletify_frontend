import React from 'react';
import toast from 'react-hot-toast';
import { useMutation } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { DynamicForm } from '@components/organisms';
import { apiService } from '@services/api.service';
import { FormField, FormFieldData } from '@types';
import { ApiResponse } from '@dto/response';

const resetPasswardFormConfig: FormField[] = [
  {
    name: 'newPassword',
    label: 'New Password',
    type: 'password',
    required: true,
    placeholder: 'Enter your password',
    validate: (value) => {
      const password = String(value || '');
      if (!password.trim()) {
        return 'Password is required';
      } else if (password.length < 6) {
        return 'Password must be at least 6 characters long';
      }
    },
  },
  {
    name: 'confirmPassword',
    label: 'Confirm Password',
    type: 'password',
    required: true,
    placeholder: 'Enter your password',
    validate: (value) => {
      const password = String(value || '');
      if (!password.trim()) {
        return 'Password is required';
      } else if (password.length < 6) {
        return 'Password must be at least 6 characters long';
      }
    },
  },
  {
    name: 'resetPasswordToken',
    label: '',
    type: 'hidden',
  },
];

type ResetPasswordFormProps = DefaultProps;

function ResetPasswordForm({ className }: ResetPasswordFormProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { mutate, isLoading } = useMutation<ApiResponse, Error, FormFieldData>(
    async (data) => await apiService.post<ApiResponse>('/account/reset-password', data),
    {
      onSuccess: (data: ApiResponse) => {
        toast.success(data.message);
        navigate('/sign-in');
      },
    }
  );

  const handleResetPasswordRequest = (formData: FormFieldData) => {
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get('verifier')!;
    mutate({ ...formData, resetPasswordToken: token });
  };

  return (
    <div className={`w-full max-w-lg mx-auto p-4 ${className}`}>
      <DynamicForm
        config={resetPasswardFormConfig}
        submitButtonLabel="Reset Password"
        submitButtonLoading={isLoading}
        onSubmit={handleResetPasswordRequest}
      />
    </div>
  );
}

export { ResetPasswordForm };
