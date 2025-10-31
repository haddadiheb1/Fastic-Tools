'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

// reCAPTCHA V3 types
declare global {
  interface Window {
    grecaptcha: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

interface ReCaptchaContextType {
  isLoaded: boolean;
  executeRecaptcha: (action: string) => Promise<string | null>;
}

const ReCaptchaContext = createContext<ReCaptchaContextType | undefined>(undefined);

interface ReCaptchaProviderProps {
  children: React.ReactNode;
}

export function ReCaptchaProvider({ children }: ReCaptchaProviderProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  useEffect(() => {
    if (!siteKey) {
      console.error('reCAPTCHA site key is not configured');
      return;
    }

    // Check if reCAPTCHA script is already loaded
    if (window.grecaptcha) {
      setIsLoaded(true);
      return;
    }

    // Load reCAPTCHA script
    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      window.grecaptcha.ready(() => {
        setIsLoaded(true);
        console.log('✅ reCAPTCHA V3 loaded successfully');
      });
    };

    script.onerror = () => {
      console.error('❌ Failed to load reCAPTCHA script');
    };

    document.head.appendChild(script);

    // Cleanup function
    return () => {
      const existingScript = document.querySelector(`script[src*="recaptcha"]`);
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, [siteKey]);

  const executeRecaptcha = async (action: string): Promise<string | null> => {
    if (!isLoaded || !window.grecaptcha || !siteKey) {
      console.warn('reCAPTCHA not loaded or configured');
      return null;
    }

    try {
      const token = await window.grecaptcha.execute(siteKey, { action });
      console.log(`✅ reCAPTCHA token generated for action: ${action}`);
      return token;
    } catch (error) {
      console.error('❌ reCAPTCHA execution failed:', error);
      return null;
    }
  };

  const contextValue: ReCaptchaContextType = {
    isLoaded,
    executeRecaptcha,
  };

  return (
    <ReCaptchaContext.Provider value={contextValue}>
      {children}
    </ReCaptchaContext.Provider>
  );
}

// Custom hook to use reCAPTCHA
export function useReCaptcha() {
  const context = useContext(ReCaptchaContext);
  
  if (context === undefined) {
    throw new Error('useReCaptcha must be used within a ReCaptchaProvider');
  }
  
  return context;
}

// Higher-order component for easy integration
export function withReCaptcha<P extends object>(
  Component: React.ComponentType<P & { executeRecaptcha: (action: string) => Promise<string | null> }>
) {
  return function WrappedComponent(props: P) {
    const { executeRecaptcha } = useReCaptcha();
    
    return <Component {...props} executeRecaptcha={executeRecaptcha} />;
  };
}

// Utility function for form submissions
export async function verifyRecaptcha(token: string, action: string): Promise<{
  success: boolean;
  score?: number;
  error?: string;
}> {
  try {
    const response = await fetch('/api/verify-recaptcha', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, action }),
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.message || 'Verification failed');
    }

    return result;
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}