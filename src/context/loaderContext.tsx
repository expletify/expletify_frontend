// context/LoadingContext.tsx

import React, { ReactNode, createContext, useState } from 'react';

interface LoadingContextType {
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
}
type LoadingProvideProps = {
  children: ReactNode;
};
export const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

// eslint-disable-next-line react/function-component-definition
export const LoadingProvider: React.FC<LoadingProvideProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  return <LoadingContext.Provider value={{ isLoading, setIsLoading }}>{children}</LoadingContext.Provider>;
};
