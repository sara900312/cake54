import React, { createContext, useContext, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

const SupabaseContext = createContext();

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};

export const SupabaseProvider = ({ children }) => {
  useEffect(() => {
    // Log Supabase initialization status
    if (supabase) {
      console.debug('Supabase client initialized successfully');
    } else {
      console.error('Supabase client is not initialized!');
    }
  }, []);

  return (
    <SupabaseContext.Provider value={{ supabase }}>
      {children}
    </SupabaseContext.Provider>
  );
};
