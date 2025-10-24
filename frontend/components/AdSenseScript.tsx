"use client";

import { useEffect } from 'react';

export default function AdSenseScript() {
  useEffect(() => {
    // Load AdSense script only once in client-side
    const hasScript = document.querySelector('script[src*="adsbygoogle"]');
    
    if (!hasScript) {
      const script = document.createElement('script');
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX';
      script.async = true;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }
  }, []);

  // This component doesn't render anything
  return null;
}