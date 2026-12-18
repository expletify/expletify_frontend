import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { DynamicForm } from '@components/organisms';
import { FormFields, FormFieldData } from '@types';
import { MdMarkEmailRead, MdInstallMobile, MdOutlinePassword, MdPinDrop } from 'react-icons/md';
import { FaUserCircle } from 'react-icons/fa';
import { FiPlus } from 'react-icons/fi';
import { PiBuildingsFill } from 'react-icons/pi';
import { useMutation } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@services/api.service';
import toast from 'react-hot-toast';
import { ApiResponse } from '@dto/response';
import { TermsModal } from '../terms-modal/terms-modal.organism';

type AccountType = 'personal' | 'organisation';

interface StateOption {
  id: string;
  name: string;
  code?: string;
}

interface CityOption {
  id: string;
  name: string;
  stateId: string;
}

type SelectOption = { value: string; label: string };

const sanitizeMobile = (value: unknown): string =>
  String(value || '')
    .replace(/\D/g, '')   
    .slice(-10);          

const getSignUpFormConfig = (
  accountType: AccountType,
  stateOptions: SelectOption[],
  cityOptions: SelectOption[],
  onStateChange: (value: string | boolean) => void,
  onOpenTerms: () => void,
): FormFields[] => [
  {
    type: 'group',
    fields: [
      {
        name: 'firstName',
        label: 'First Name',
        type: 'text',
        fieldWith: 'icon',
        icon: FaUserCircle,
        required: true,
        placeholder: 'First name',
      },
      {
        name: 'lastName',
        label: 'Last Name',
        type: 'text',
        fieldWith: 'icon',
        icon: FiPlus,
        required: true,
        placeholder: 'Last name',
      },
    ],
  },
  {
    name: 'email',
    label: 'Email Id',
    type: 'email',
    fieldWith: 'icon',
    icon: MdMarkEmailRead,
    required: true,
    placeholder: 'Email address',
    validate: (value) => {
      const email = String(value || '').trim();
      if (!email) {
        return 'Email is required';
      }
      const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!regex.test(email)) {
        return 'Please enter a valid email address';
      }
    },
  },
  ...(accountType === 'organisation'
    ? [
      {
        name: 'company',
        label: 'Company',
        type: 'text' as const,
        fieldWith: 'icon' as const,
        icon: PiBuildingsFill,
        required: true,
        placeholder: 'Company name',
        validate: (value: string | boolean | number | Date | string[]) => {
          const company = String(value || '').trim();
          if (!company) {
            return 'Company is required';
          }
        },
      },
    ]
    : []),
  {
    name: 'mobile',
    label: 'Mobile',
    type: 'text',
    fieldWith: 'icon',
    icon: MdInstallMobile,
    required: true,
    placeholder: 'Mobile number',
    validate: (value) => {
    const mobile = sanitizeMobile(value);
      if (!mobile) {
      return 'Mobile number is required';
      }
      if (!/^[6-9]\d{9}$/.test(mobile)) {
       return 'Please enter a valid 10-digit mobile number';
      }
    },
  },
  {
    type: 'group',
    fields: [
      {
        name: 'state',
        label: 'State',
        type: 'select',
        required: true,
        options: stateOptions,
        placeholder: 'Select State',
        onChange: onStateChange,
      },
      {
        name: 'city',
        label: 'City',
        type: 'select',
        required: true,
        placeholder: 'Select city',
        options: cityOptions,
      },
    ],
  },
  {
    name: 'pincode',
    label: 'Pincode',
    type: 'text',
    fieldWith: 'icon',
    icon: MdPinDrop,
    required: true,
    placeholder: 'Pincode (e.g. 411001)',
    validate: (value) => {
      const pincode = String(value || '').trim();
      if (!pincode) {
        return 'Pincode is required';
      }
      const regex = /^[1-9][0-9]{5}$/;
      if (!regex.test(pincode)) {
        return 'Please enter a valid 6-digit pincode';
      }
    },
  },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    fieldWith: 'icon',
    icon: MdOutlinePassword,
    required: true,
    placeholder: 'Password',
    validate: (value) => {
      const password = String(value || '');
      if (!password) {
        return 'Password is required';
      }
      if (password.length < 8) {
        return 'Password must be at least 8 characters long';
      }
      if (!/[A-Z]/.test(password)) {
        return 'Password must contain at least one uppercase letter';
      }
      if (!/[a-z]/.test(password)) {
        return 'Password must contain at least one lowercase letter';
      }
      if (!/[0-9]/.test(password)) {
        return 'Password must contain at least one digit';
      }
      if (!/[!@#$%^&*]/.test(password)) {
        return 'Password must contain at least one special character (@, #, $, %, &, *)';
      }
    },
  },
  {
    name: 'agreement',
    label: (
      <span>
        By Clicking, You Agree to the{' '}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onOpenTerms();
          }}
          className="text-dc-accent hover:underline font-semibold cursor-pointer inline"
        >
          Terms and Conditions
        </button>
      </span>
    ),
    type: 'checkbox',
    required: true,
    validate: (value) => {
      const checked = value as boolean;
      if (!checked) {
        return 'You must accept the terms';
      }
    },
  },
];

type SignUpFormProps = {
  className?: string;
};

function SignUpForm({ className }: SignUpFormProps) {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<AccountType>('personal');
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  // State and city data from API
  const [states, setStates] = useState<StateOption[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [selectedStateName, setSelectedStateName] = useState<string>('');

  // Fetch states on mount
  useEffect(() => {
    const fetchStates = async () => {
      setLoadingStates(true);
      try {
        const data = await apiService.get<StateOption[]>('/location/states');
        setStates(data);
      } catch (error) {
        console.error('Failed to fetch states:', error);
        toast.error('Failed to load states');
      } finally {
        setLoadingStates(false);
      }
    };
    fetchStates();
  }, []);

  // Fetch cities when selected state changes
  useEffect(() => {
    if (!selectedStateName) {
      setCities([]);
      return;
    }

    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        const data = await apiService.get<CityOption[]>('/location/cities', {
          stateName: selectedStateName,
        });
        setCities(data);
      } catch (error) {
        console.error('Failed to fetch cities:', error);
        toast.error('Failed to load cities');
      } finally {
        setLoadingCities(false);
      }
    };
    fetchCities();
  }, [selectedStateName]);

  // Handler for state select change
  const handleStateChange = useCallback((value: string | boolean) => {
    setSelectedStateName(value as string);
    setCities([]);
  }, []);

  // Convert API data to select options
  const stateOptions: SelectOption[] = useMemo(() => {
    if (loadingStates) {
      return [{ value: '', label: 'Loading states...' }];
    }
    return states.map((s) => ({ value: s.name, label: s.name }));
  }, [states, loadingStates]);

  const cityOptions: SelectOption[] = useMemo(() => {
    if (!selectedStateName) {
      return [{ value: '', label: 'Select a state first' }];
    }
    if (loadingCities) {
      return [{ value: '', label: 'Loading cities...' }];
    }
    return cities.map((c) => ({ value: c.name, label: c.name }));
  }, [cities, selectedStateName, loadingCities]);

  const formConfig = useMemo(
    () =>
      getSignUpFormConfig(
        accountType,
        stateOptions,
        cityOptions,
        handleStateChange,
        () => setIsTermsModalOpen(true),
      ),
    [accountType, stateOptions, cityOptions, handleStateChange],
  );

  const { mutate, isLoading } = useMutation<ApiResponse, Error, FormFieldData>(
    async (data) => await apiService.post<ApiResponse>('/account/sign-up', data),
    {
      onSuccess: (res: ApiResponse, variables) => {
        toast.success(res.message);
        navigate('/verify-email', { state: { email: variables.email } });
      },
    }
  );

  const handleRegistrationRequest = (formData: FormFieldData) => {
    const cleanedMobile = String(formData.mobile || '')
      .replace(/[\s\-()]/g, '')
      .replace(/^(\+91|91|0)/, '');

    const payload: FormFieldData = {
      ...formData,
      accountType,
      mobile: cleanedMobile,
      pincode: String(formData.pincode || '').trim(),
    };

    if (accountType === 'personal') {
      delete payload.company;
    }

    console.log(payload);
    mutate(payload);
  };

  const handleAcceptTermsInModal = () => {
    setIsTermsModalOpen(false);
    const agreementCheckbox = document.querySelector<HTMLInputElement>('input[name="agreement"]');
    if (agreementCheckbox && !agreementCheckbox.checked) {
      agreementCheckbox.click();
    }
  };

  return (
    <div className={`w-full mx-auto ${className}`}>
      {/* Account Type Selector */}
      <div className="mb-3">
        <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 border border-gray-200 rounded-lg">
          <button
            type="button"
            className={`py-2 px-3 text-sm font-medium rounded-md transition-all ${accountType === 'personal'
                ? 'bg-white shadow text-dc-accent-1 font-semibold'
                : 'text-gray-500 hover:text-gray-900'
              }`}
            onClick={() => setAccountType('personal')}
          >
            Personal Account
          </button>
          <button
            type="button"
            className={`py-2 px-3 text-sm font-medium rounded-md transition-all ${accountType === 'organisation'
                ? 'bg-white shadow text-dc-accent-1 font-semibold'
                : 'text-gray-500 hover:text-gray-900'
              }`}
            onClick={() => setAccountType('organisation')}
          >
            Organisation
          </button>
        </div>
      </div>

      <DynamicForm
        key={accountType}
        config={formConfig}
        submitButtonLabel="I Accept and Proceed"
        className="flex flex-col gap-3 w-full py-2"
        submitButtonLoading={isLoading}
        onSubmit={handleRegistrationRequest}
      />

      <TermsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
        onAccept={handleAcceptTermsInModal}
      />
    </div>
  );
}

export { SignUpForm };
