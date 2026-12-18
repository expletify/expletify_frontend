import React from 'react';
import toast from 'react-hot-toast';
import { useMutation } from 'react-query';
import { DynamicForm } from '@components/organisms';
import { apiService } from '@services/api.service';
import { FormField, FormFieldData } from '@types';
import { ApiResponse } from '@dto/response';
import { useNavigate } from 'react-router-dom';

const forgotPasswardFormConfig: FormField[] = [
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    placeholder: 'Enter your email address',
    validate: (value) => {
      const email = String(value || '').trim();
      if (!email) {
        return 'Email is required';
      }
      const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!regex.test(email)) {
        return 'Invalid email format';
      }
    },
  },
];

type ForgotPasswordFormProps = DefaultProps;

function ForgotPasswordForm({ className }: ForgotPasswordFormProps) {
  const navigate = useNavigate();
  const { mutate, isLoading } = useMutation<ApiResponse, Error, FormFieldData>(
    async (data) => await apiService.post<ApiResponse>('/account/forgot-password', data),
    {
      onSuccess: (data: ApiResponse) => {
        toast.success(data.message);
        navigate('/sign-in');
      },
    }
  );

  const handleForgetPasswordRequest = (formData: FormFieldData) => {
    mutate(formData);
  };

  return (
    <div className={`w-full max-w-lg mx-auto p-4 ${className}`}>
      <DynamicForm
        config={forgotPasswardFormConfig}
        submitButtonLabel="Forgot Password"
        submitButtonLoading={isLoading}
        onSubmit={handleForgetPasswordRequest}
      />
    </div>
  );
}

export { ForgotPasswordForm };
