import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface TokenContextType {
  accessToken: string | null;
  refreshToken: string | null;
  setAccessToken: (token: string | null) => void;
  setRefreshToken: (token: string | null) => void;
  clearTokens: () => void;
  isAuthenticated: boolean;
}

const TokenContext = createContext<TokenContextType | undefined>(undefined);

const getCookie = (cookieName: string): string => {
  const cookies = document.cookie.split(';');
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i].trim();
    if (cookie.startsWith(cookieName + '=')) {
      return decodeURIComponent(cookie.substring(cookieName.length + 1));
    }
  }
  return '';
};

const setCookie = (cookieName: string, cookieValue: string, days: number = 7) => {
  const date = new Date();
  date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
  const expires = `expires=${date.toUTCString()}`;
  document.cookie = `${cookieName}=${encodeURIComponent(cookieValue)}; ${expires}; path=/; SameSite=Strict`;
};

const deleteCookie = (cookieName: string) => {
  document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

export const TokenProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [accessToken, setAccessTokenState] = useState<string | null>(() => {
    return getCookie('accessToken') || null;
  });

  const [refreshToken, setRefreshTokenState] = useState<string | null>(() => {
    return getCookie('refreshToken') || null;
  });

  const setAccessToken = (token: string | null) => {
    setAccessTokenState(token);
    if (token) {
      setCookie('accessToken', token);
    } else {
      deleteCookie('accessToken');
    }
  };

  const setRefreshToken = (token: string | null) => {
    setRefreshTokenState(token);
    if (token) {
      setCookie('refreshToken', token, 30); // Refresh token lasts longer
    } else {
      deleteCookie('refreshToken');
    }
  };

  const clearTokens = () => {
    setAccessToken(null);
    setRefreshToken(null);
  };

  // Sync with cookie changes
  useEffect(() => {
    const checkCookies = () => {
      const currentAccessToken = getCookie('accessToken');
      const currentRefreshToken = getCookie('refreshToken');
      
      if (currentAccessToken !== accessToken) {
        setAccessTokenState(currentAccessToken || null);
      }
      if (currentRefreshToken !== refreshToken) {
        setRefreshTokenState(currentRefreshToken || null);
      }
    };

    // Check cookies periodically (every 1 second)
    const interval = setInterval(checkCookies, 1000);

    return () => clearInterval(interval);
  }, [accessToken, refreshToken]);

  const isAuthenticated = !!accessToken;

  return React.createElement(
    TokenContext.Provider,
    { 
      value: { 
        accessToken, 
        refreshToken, 
        setAccessToken, 
        setRefreshToken, 
        clearTokens, 
        isAuthenticated 
      } 
    },
    children
  );
};

export const useToken = () => {
  const context = useContext(TokenContext);
  if (!context) {
    throw new Error('useToken must be used within a TokenProvider');
  }
  return context;
};

// Legacy export for backward compatibility
export const token: string = getCookie('accessToken') || '';
