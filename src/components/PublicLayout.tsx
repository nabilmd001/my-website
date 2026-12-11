import React from 'react';
import { Footer } from './Footer';
import { Header } from './Header';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#172033]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};
