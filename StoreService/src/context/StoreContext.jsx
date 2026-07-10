import React, { createContext, useContext, useState } from 'react';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  // storeId comes from your auth/session – hardcode for dev or read from localStorage
  const [storeId] = useState(
    () => localStorage.getItem('storeId') || 'STORE-001'
  );

  const [globalLoading, setGlobalLoading] = useState(false);

  return (
    <StoreContext.Provider value={{ storeId, globalLoading, setGlobalLoading }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStoreContext = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStoreContext must be inside StoreProvider');
  return ctx;
};