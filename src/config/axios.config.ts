import { localStorageService } from '@services/local-storage.service';
import { StorageKeys } from '@utils/constants/storage.constant';
import axios, { AxiosError } from 'axios';
import { ApiResponse } from 'dto/response/api-response';
import toast from 'react-hot-toast';

const axiosInstance = axios.create({ baseURL: import.meta.env.VITE_REACT_APP_BASE_URL });
//intercept request for attaching auth token
axiosInstance.interceptors.request.use(
  (config) => {
    const isSuperAdminContext = window.location.pathname.includes('/super-admin') || config.url?.includes('super-admin');
    const isSchoolAdminContext = window.location.pathname.includes('/admin/dashboard') || config.url?.includes('school-forms/school/admin') || config.url?.includes('certificate-templates');
    
    const superAdminToken = localStorage.getItem('super_admin_token');
    const adminToken = localStorage.getItem('school_admin_token');
    const userToken = localStorageService.getItem<string>(StorageKeys.TOKEN);

    const token = isSuperAdminContext 
      ? superAdminToken 
      : (isSchoolAdminContext ? (adminToken || userToken) : userToken);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

//intercept response to handle error
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<ApiResponse>) => {
    // Log the full error for debugging purposes
    console.log("Axios error:", error);

    // Check if the error response exists and if it's an unauthorized error
    if (error.response?.status === 401) {
      const isSuperAdminContext = window.location.pathname.includes('/super-admin') || error.config?.url?.includes('super-admin');
      const isSchoolAdminContext = window.location.pathname.includes('/admin/dashboard') || error.config?.url?.includes('school-forms/school/admin') || error.config?.url?.includes('certificate-templates');
      
      const loginUrl = isSuperAdminContext 
        ? '/super-admin/sign-in' 
        : (isSchoolAdminContext ? '/school/admin/sign-in' : '/sign-in');
      
      // Redirect to login page
      window.location.replace(loginUrl); 
      return Promise.reject(error); 
    }

    // Handle other errors and display appropriate messages
    let errorMessage = 'An unknown error occurred.';
    if (error.response) {
      errorMessage = error.response.data.message || error.response.statusText;
    } else if (error.request) {
      errorMessage = 'No response received from the server.';
    } else {
      errorMessage = error.message;
    }
    toast.error(errorMessage, { id: "globalError" });
    return Promise.reject(error); // Ensure the promise is rejected
  }
);

export default axiosInstance;
