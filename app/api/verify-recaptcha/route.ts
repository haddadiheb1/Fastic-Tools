import { NextRequest, NextResponse } from 'next/server';

interface RecaptchaVerificationRequest {
  token: string;
  action: string;
}

interface GoogleRecaptchaResponse {
  success: boolean;
  score: number;
  action: string;
  challenge_ts: string;
  hostname: string;
  'error-codes'?: string[];
}

export async function POST(request: NextRequest) {
  try {
    const { token, action }: RecaptchaVerificationRequest = await request.json();

    // Validate input
    if (!token || !action) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Token and action are required' 
        },
        { status: 400 }
      );
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    
    if (!secretKey) {
      console.error('❌ reCAPTCHA secret key not configured in .env.local');
      return NextResponse.json(
        { 
          success: false, 
          error: 'reCAPTCHA not configured' 
        },
        { status: 500 }
      );
    }

    // Verify token with Google
    const verificationUrl = 'https://www.google.com/recaptcha/api/siteverify';
    const verificationData = new URLSearchParams({
      secret: secretKey,
      response: token,
    });

    const verificationResponse = await fetch(verificationUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: verificationData,
    });

    const verificationResult: GoogleRecaptchaResponse = await verificationResponse.json();

    // Log verification attempt
    console.log('🔐 reCAPTCHA verification attempt:', {
      action,
      success: verificationResult.success,
      score: verificationResult.score,
      hostname: verificationResult.hostname,
      timestamp: new Date().toISOString(),
    });

    // Check if verification failed
    if (!verificationResult.success) {
      console.warn('❌ reCAPTCHA verification failed:', {
        action,
        errors: verificationResult['error-codes'],
      });
      
      return NextResponse.json(
        { 
          success: false, 
          error: 'reCAPTCHA verification failed',
          details: verificationResult['error-codes']
        },
        { status: 400 }
      );
    }

    // Check action match
    if (verificationResult.action !== action) {
      console.warn('❌ reCAPTCHA action mismatch:', {
        expected: action,
        received: verificationResult.action,
      });
      
      return NextResponse.json(
        { 
          success: false, 
          error: 'Action mismatch' 
        },
        { status: 400 }
      );
    }

    // Define score thresholds for different actions
    const scoreThresholds: { [key: string]: number } = {
      contact_form: 0.5,
      newsletter: 0.6,
      download: 0.4,
      default: 0.5,
    };

    const threshold = scoreThresholds[action] || scoreThresholds.default;
    const isScoreValid = verificationResult.score >= threshold;

    if (!isScoreValid) {
      console.warn('❌ reCAPTCHA score too low:', {
        action,
        score: verificationResult.score,
        threshold,
      });
      
      return NextResponse.json(
        { 
          success: false, 
          error: 'Security verification failed. Please try again.',
          score: verificationResult.score 
        },
        { status: 400 }
      );
    }

    // Success
    console.log('✅ reCAPTCHA verification successful:', {
      action,
      score: verificationResult.score,
      threshold,
    });

    return NextResponse.json({
      success: true,
      score: verificationResult.score,
      action: verificationResult.action,
    });

  } catch (error) {
    console.error('❌ reCAPTCHA verification error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Verification service unavailable' 
      },
      { status: 500 }
    );
  }
}