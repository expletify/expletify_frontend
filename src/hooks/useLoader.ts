import { LoadingContext } from '@context/loaderContext';
import { useContext } from 'react';

export const useLoader = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};
