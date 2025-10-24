"use client";

import { useEffect, useRef } from 'react';

interface AdBannerProps {
  slotId: string;
  format?: 'horizontal' | 'vertical' | 'rectangle';
  className?: string;
}

export default function AdBanner({ slotId, format = 'horizontal', className = '' }: AdBannerProps) {
  const adRef = useRef<HTMLDivElement>(null);
  
  // Set dimensions based on format
  const dimensions = {
    horizontal: { width: '728px', height: '90px' },
    vertical: { width: '300px', height: '600px' },
    rectangle: { width: '300px', height: '250px' },
  };
  
  const { width, height } = dimensions[format];
  
  useEffect(() => {
    // This is where you would initialize Google AdSense
    // For now, we're just creating a placeholder
    
    // When implementing actual AdSense:
    // 1. Load the AdSense script if not already loaded
    // 2. Define the ad slot
    // 3. Render the ad
    
    // Example AdSense implementation (commented out for now)
    /*
    if (window.adsbygoogle === undefined) {
      const script = document.createElement('script');
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX';
      script.async = true;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }
    
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error('AdSense error:', error);
    }
    */
  }, []);
  
  return (
    <div className={`w-full mx-auto overflow-hidden flex justify-center ${className}`}>
      <div 
        ref={adRef}
        className="ad-container bg-gray-100 border border-gray-200 rounded-lg flex items-center justify-center"
        style={{ 
          width: '100%', 
          maxWidth: width,
          minHeight: height
        }}
        data-ad-slot={slotId}
      >
        <div className="text-center text-gray-400 text-sm">
          Advertisement
        </div>
        
        {/* Uncomment when implementing actual AdSense */}
        {/*
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width, height }}
          data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
        */}
      </div>
    </div>
  );
}