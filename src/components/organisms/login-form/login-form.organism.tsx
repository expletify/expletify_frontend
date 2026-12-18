import React from 'react';
import toast from 'react-hot-toast';
import { useMutation } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { DynamicForm } from '@components/organisms';
import { apiService } from '@services/api.service';
import { localStorageService } from '@services/local-storage.service';
import { FormField, FormFieldData } from '@types';
import { StorageKeys } from '@utils/constants/storage.constant';
import { LoginResponse } from 'dto/response/login.response.dto';
import { VLink } from '@components/atoms/link/v-link.atom';

const loginFormConfig: FormField[] = [
  {
    name: 'email',
    label: 'Email Address',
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
  {
    name: 'password',
    label: (
      <div className="flex justify-between">
        <div>Password</div>
        <VLink to="/forgot-password">Forgot Password</VLink>
      </div>
    ),
    type: 'password',
    required: true,
    placeholder: 'Enter your password',
    validate: (value) => {
      const password = String(value || '');
      if (!password.trim()) {
        return 'Password is required';
      }
    },
  },
];

type LoginFormProps = DefaultProps;

function LoginForm({ className }: LoginFormProps) {
  const navigate = useNavigate();
  const { mutate: triggerLogin, isLoading } = useMutation<LoginResponse, Error, FormFieldData>(
    async (data) => await apiService.post<LoginResponse>('/account/sign-in', data),
    {
      onSuccess: (data) => {
        localStorageService.setItem(StorageKeys.TOKEN, data.token);
        toast.success('Login successful');
        navigate('/dashboard');
      },
    }
  );

  const handleLoginRequest = (formData: FormFieldData) => {
    triggerLogin(formData);
  };

  return (
    <div className={`w-full ${className}`}>
      <DynamicForm
        config={loginFormConfig}
        submitButtonLabel="Login"
        submitButtonLoading={isLoading}
        onSubmit={handleLoginRequest}
      />
    </div>
  );
}

export { LoginForm };
