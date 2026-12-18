import React, { ReactNode } from 'react';
import { Header, Footer } from '.';

function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}

export { Layout };
