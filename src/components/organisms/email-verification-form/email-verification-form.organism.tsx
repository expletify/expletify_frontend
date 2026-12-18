import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation } from 'react-query';
import { DynamicForm } from '@components/organisms';
import { apiService } from '@services/api.service';
import { FormField, FormFieldData } from '@types';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiResponse, EmailVerificationResponse } from '@dto/response';
import { Link } from '@components/atoms';
import { localStorageService } from '@services/local-storage.service';
import { StorageKeys } from '@utils/constants/storage.constant';

type EmailVerificationFormProps = DefaultProps;

function EmailVerificationForm({ className }: EmailVerificationFormProps) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState<string>(state?.email);

  const { mutate, isLoading } = useMutation<EmailVerificationResponse, Error, FormFieldData>(
    async (data) => await apiService.post<EmailVerificationResponse>('/account/verify-email', data),
    {
      onSuccess: (data: EmailVerificationResponse) => {
        //toast.success(data.message);
        //navigate('/sign-in');
        console.log(data);
        localStorageService.setItem(StorageKeys.TOKEN, data.token);
        toast.success('Email Verified Successfully !');
        navigate('/dashboard');
      },
    }
  );

  const { mutate: mutateResendCode, isLoading: isResendCodeLoading } = useMutation<ApiResponse, Error, FormFieldData>(
    async (data) => await apiService.post<ApiResponse>('/account/verification-code', data),
    {
      onSuccess: (data: ApiResponse, variables) => {
        toast.success(data.message);
        setUserEmail(variables.email as string);
      },
    }
  );

  const handleFormSubmission = (formData: FormFieldData) => {
    if (userEmail) {
      mutate(formData);
    } else {
      mutateResendCode(formData);
    }
  };

  const emailVerificationFormConfig: FormField[] = [
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      value: userEmail,
      required: !userEmail,
      disabled: !!userEmail,
      placeholder: 'Enter your email',
      validate: (value) => {
        if (!userEmail && (value as string)?.length < 6) {
          return 'Email is required';
        }
      },
    },
    {
      name: 'verificationCode',
      label: 'Verification Code',
      type: userEmail ? 'number' : 'hidden',
      required: userEmail ? true : false,
      placeholder: 'Enter your verification code',
      validate: (value) => {
        if ((value as string)?.length < 6) {
          return 'Verification code is required';
        }
      },
    },
  ];

  return (
    <div className={`relative w-full  ${className}`}>
      <DynamicForm
        config={emailVerificationFormConfig}
        submitButtonLabel={userEmail ? 'Verify Email' : 'Send Code'}
        submitButtonLoading={isLoading || isResendCodeLoading}
        onSubmit={(data) => handleFormSubmission({ ...data, email: data.email ?? userEmail })}
      />

      {userEmail && (
        <Link wrapperClasses="mt-5 text-center" onClick={() => mutateResendCode({ email: userEmail })}>
          Resend code again
        </Link>
      )}
    </div>
  );
}

export { EmailVerificationForm };
