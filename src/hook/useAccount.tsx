import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Account {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  avatarUrl: string;
  sid: string;
}

interface AccountContextType {
  user: Account | null;
  setUser: (user: Account | null) => void;
  updateUser: (updates: Partial<Account>) => void;
  clearUser: () => void;
}

const AccountContext = createContext<AccountContextType | undefined>(undefined);

export const AccountProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<Account | null>(() => {
    try {
      const storedUser = localStorage.getItem('user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  const setUser = (newUser: Account | null) => {
    setUserState(newUser);
    if (newUser) {
      localStorage.setItem('user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('user');
    }
  };

  const updateUser = (updates: Partial<Account>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
    }
  };

  const clearUser = () => {
    setUser(null);
  };

  useEffect(() => {
    // Sync with storage changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        try {
          const newUser = e.newValue ? JSON.parse(e.newValue) : null;
          setUserState(newUser);
        } catch {
          setUserState(null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return React.createElement(
    AccountContext.Provider,
    { value: { user, setUser, updateUser, clearUser } },
    children
  );
};

export const useAccount = () => {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error('useAccount must be used within an AccountProvider');
  }
  return context;
};

// Legacy default export for backward compatibility
const user: Account = (() => {
  try {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : {} as Account;
  } catch {
    return {} as Account;
  }
})();

export default user;
