import { useContext } from 'react';
import AppContext from '@/context/AppContext';

export const useApp = () => {
  const ctx = useContext(AppContext as any);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};

export default useApp;
