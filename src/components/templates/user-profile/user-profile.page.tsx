import React, { useState, useEffect } from 'react';
import { Search, Bell } from 'lucide-react';
import { useQuery, useMutation } from 'react-query';
import toast from 'react-hot-toast';
import { apiService } from '@services/api.service';
import { tokenService } from '@services/token.service';
import { useLoggedInUser } from '@hooks';
import { UserResponseDTO } from '@dto/response';

import { Loader } from '@components/molecules';

interface ProfileFormData {
  fullName: string;
  Organisation: string;
  address: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  pincode: string;
}

function UserProfile() {
  const loggedInUser = useLoggedInUser();
  const userId = tokenService.getValueFromToken('id') || loggedInUser?.id;

  // ── Form State (Initially empty, populated dynamically from API) ──
  const [formData, setFormData] = useState<ProfileFormData>({
    fullName: '',
    Organisation: '',
    address: '',
    phone: '',
    email: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [searchQuery, setSearchQuery] = useState('');

  // ── Fetch existing profile details from API ──
  const { data: userData, isLoading } = useQuery<UserResponseDTO, Error>(
    ['userProfile', userId],
    async () => {
      return await apiService.get<UserResponseDTO>(`users/${userId}`);
    },
    {
      enabled: !!userId,
      staleTime: 0,
      refetchOnMount: true,
    }
  );

  // ── Sync fetched userData or loggedInUser to form state ──
  useEffect(() => {
    if (userData) {
      const name =
        userData.firstName && userData.lastName
          ? `${userData.firstName} ${userData.lastName}`.trim()
          : userData.firstName || userData.lastName || loggedInUser?.name || '';
      setFormData({
        fullName: name,
        email: userData.email || loggedInUser?.email || '',
        phone: userData.mobile || '',
        Organisation: userData.company || (userData.accountType === 'personal' ? 'Personal' : ''),
        address: (userData as any).address || '',
        city: userData.city || '',
        state: userData.state || '',
        pincode: userData.pincode || '',
      });
    } else if (loggedInUser) {
      const name =
        loggedInUser.firstName && loggedInUser.lastName
          ? `${loggedInUser.firstName} ${loggedInUser.lastName}`.trim()
          : loggedInUser.name || '';
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || name,
        email: prev.email || loggedInUser.email || '',
        Organisation:
          prev.Organisation ||
          (loggedInUser as any).company ||
          ((loggedInUser as any).accountType === 'personal' ? 'Personal' : ''),
        city: prev.city || (loggedInUser as any).city || '',
        state: prev.state || (loggedInUser as any).state || '',
        pincode: prev.pincode || (loggedInUser as any).pincode || '',
      }));
    }
  }, [userData, loggedInUser]);

  const isOrganisationEmpty =
    !formData.Organisation ||
    !formData.Organisation.trim() ||
    formData.Organisation.toLowerCase() === 'personal' ||
    userData?.accountType === 'personal';

  // ── Update Profile Mutation (simple API integration) ──
  const updateProfileMutation = useMutation(
    async (payload: ProfileFormData) => {
      if (!userId) {
        // Mock fallback if user is not authenticated with real backend
        return new Promise((resolve) => setTimeout(resolve, 600));
      }
      const [firstName, ...rest] = payload.fullName.trim().split(' ');
      const lastName = rest.join(' ');
      return await apiService.put(`users/${userId}`, {
        firstName,
        lastName,
        company: isOrganisationEmpty ? '' : payload.Organisation,
        accountType: isOrganisationEmpty ? 'personal' : (userData?.accountType || 'organisation'),
        mobile: payload.phone,
        email: payload.email,
        address: payload.address,
        city: payload.city,
        state: payload.state,
        pincode: payload.pincode,
      });
    },
    {
      onSuccess: () => {
        toast.success('Profile updated successfully!');
      },
      onError: (error: any) => {
        toast.error(error?.message || 'Failed to update profile');
      },
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* ── Top Header / Breadcrumb Bar ── */}
      <header className="h-16 px-6 sm:px-8 border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-20 flex items-center justify-between">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400 font-medium">Expletify</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">Profile</span>
        </div>

        {/* Right Search & Notifications */}
        <div className="flex items-center gap-3">
          {/* <div className="relative flex items-center">
            <Search
              size={15}
              className="absolute left-3 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-48 sm:w-64 pl-9 pr-11 py-1.5 text-xs bg-white border border-slate-200 rounded-full text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs transition-colors"
            />
            <span className="absolute right-2.5 text-[10px] font-medium text-slate-400 bg-slate-100 border border-slate-200/80 px-1.5 py-0.5 rounded">
              ⌘K
            </span>
          </div>*/}

          <button
            type="button"
            className="relative w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" />
          </button>
        </div>
      </header>

      {/* ── Main Content Area ── */}
      <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
        {/* Page Title */}
        <div className="mb-7">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1528] tracking-tight">
            Profile
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-400 mt-1">
            Your personal and business details.
          </p>
        </div>

        {/* Profile Details Form Card */}
        {isLoading && !userData ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 shadow-sm min-h-[360px] flex items-center justify-center">
            <Loader type="page" text="Loading profile details..." />
          </div>
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Row 1: Full name & Computer center */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2"
                  >
                    Full name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label
                    htmlFor={isOrganisationEmpty ? 'accountType' : 'Organisation'}
                    className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2"
                  >
                    {isOrganisationEmpty ? 'Account Type' : 'Organisation'}
                  </label>
                  <input
                    id={isOrganisationEmpty ? 'accountType' : 'Organisation'}
                    name={isOrganisationEmpty ? 'accountType' : 'Organisation'}
                    type="text"
                    value={isOrganisationEmpty ? 'Personal' : formData.Organisation}
                    onChange={handleChange}
                    disabled={isOrganisationEmpty}
                    readOnly={isOrganisationEmpty}
                    className={`w-full px-4 py-3 border border-slate-200 rounded-xl text-sm transition-all shadow-2xs ${
                      isOrganisationEmpty
                        ? 'bg-slate-100/80 text-slate-600 cursor-not-allowed font-medium'
                        : 'bg-slate-50/70 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                    }`}
                    placeholder={isOrganisationEmpty ? 'Personal' : 'Enter organisation name'}
                  />
                </div>
              </div>

              {/* Row 2: Address (Full width)
            <div>
              <label
                htmlFor="address"
                className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2"
              >
                Address
              </label>
              <input
                id="address"
                name="address"
                type="text"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                placeholder="Enter address"
              />
            </div>
             */}

              {/* Row 3: Phone & Email */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2"
                  >
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="text"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                    placeholder="Enter email address"
                  />
                </div>
              </div>

              {/* Row 4: City, State & Pincode */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label
                    htmlFor="city"
                    className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2"
                  >
                    City
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                    placeholder="Enter city"
                  />
                </div>

                <div>
                  <label
                    htmlFor="state"
                    className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2"
                  >
                    State
                  </label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                    placeholder="Enter state"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pincode"
                    className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2"
                  >
                    Pincode
                  </label>
                  <input
                    id="pincode"
                    name="pincode"
                    type="text"
                    value={formData.pincode}
                    onChange={handleChange}
                    maxLength={6}
                    className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                    placeholder="Enter 6-digit pincode"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={updateProfileMutation.isLoading}
                  className="px-6 py-2.5 bg-[#1E5EFF] hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {updateProfileMutation.isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export { UserProfile };
