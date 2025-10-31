import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: string;
  recaptchaToken?: string;
}

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validate form data
function validateFormData(data: ContactFormData): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name?.trim()) {
    errors.push('Name is required');
  }

  if (!data.email?.trim()) {
    errors.push('Email is required');
  } else if (!emailRegex.test(data.email)) {
    errors.push('Please enter a valid email address');
  }

  if (!data.subject?.trim()) {
    errors.push('Subject is required');
  }

  if (!data.message?.trim()) {
    errors.push('Message is required');
  } else if (data.message.trim().length < 10) {
    errors.push('Message must be at least 10 characters long');
  }

  if (!data.inquiryType?.trim()) {
    errors.push('Inquiry type is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Sanitize input to prevent XSS
function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove < and > characters
    .trim()
    .substring(0, 1000); // Limit length
}

// Create Nodemailer transporter
function createTransporter() {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = parseInt(process.env.SMTP_PORT || '587');
  const smtpSecure = process.env.SMTP_SECURE === 'true';
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpHost || !smtpUser || !smtpPass) {
    throw new Error('SMTP configuration is incomplete. Please check your environment variables.');
  }

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    // Additional options for better compatibility
    tls: {
      rejectUnauthorized: false
    }
  });
}

// Format email content
function formatEmailContent(data: ContactFormData): { html: string; text: string } {
  const inquiryTypeMap: { [key: string]: string } = {
    general: 'General Inquiry',
    support: 'Technical Support',
    feedback: 'Feedback & Suggestions',
    business: 'Business Partnership',
    bug: 'Bug Report'
  };

  const inquiryType = inquiryTypeMap[data.inquiryType] || data.inquiryType;
  const timestamp = new Date().toLocaleString();

  const textContent = `
New Contact Form Submission - Fastic Tools

Inquiry Type: ${inquiryType}
Name: ${data.name}
Email: ${data.email}
Subject: ${data.subject}

Message:
${data.message}

---
Submitted at: ${timestamp}
  `.trim();

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #2563eb; margin-bottom: 20px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
          📧 New Contact Form Submission
        </h2>
        
        <div style="margin-bottom: 20px;">
          <h3 style="color: #374151; margin-bottom: 15px;">Contact Details:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #6b7280; width: 120px;">Inquiry Type:</td>
              <td style="padding: 8px 0; color: #374151;">${inquiryType}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #6b7280;">Name:</td>
              <td style="padding: 8px 0; color: #374151;">${data.name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #6b7280;">Email:</td>
              <td style="padding: 8px 0; color: #374151;">
                <a href="mailto:${data.email}" style="color: #2563eb; text-decoration: none;">${data.email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #6b7280;">Subject:</td>
              <td style="padding: 8px 0; color: #374151;">${data.subject}</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 20px;">
          <h3 style="color: #374151; margin-bottom: 15px;">Message:</h3>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; border-left: 4px solid #2563eb;">
            <p style="margin: 0; line-height: 1.6; color: #374151; white-space: pre-wrap;">${data.message}</p>
          </div>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280;">
          <p style="margin: 0;">Submitted at: ${timestamp}</p>
          <p style="margin: 5px 0 0 0;">From: Fastic Tools Contact Form</p>
        </div>
      </div>
    </div>
  `;

  return { html: htmlContent, text: textContent };
}

// Send email using Nodemailer
async function sendEmail(data: ContactFormData): Promise<{ success: boolean; error?: string }> {
  try {
    const transporter = createTransporter();
    const { html, text } = formatEmailContent(data);
    
    const fromEmail = process.env.FROM_EMAIL || process.env.SMTP_USER;
    const fromName = process.env.FROM_NAME || 'Fastic Tools';
    const toEmail = process.env.TO_EMAIL || 'support@fastictools.com';

    const mailOptions = {
      from: `"${fromName}" <${fromEmail}>`,
      to: toEmail,
      replyTo: data.email,
      subject: `[Fastic Tools] ${data.subject}`,
      text: text,
      html: html,
    };

    // Verify transporter configuration
    await transporter.verify();
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email sent successfully:', {
      messageId: info.messageId,
      from: data.email,
      subject: data.subject,
      timestamp: new Date().toISOString()
    });

    return { success: true };
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to send email';
    
    if (error instanceof Error) {
      if (error.message.includes('SMTP configuration')) {
        errorMessage = 'Email service is not configured properly';
      } else if (error.message.includes('authentication')) {
        errorMessage = 'Email authentication failed';
      } else if (error.message.includes('connection')) {
        errorMessage = 'Could not connect to email server';
      } else {
        errorMessage = error.message;
      }
    }
    
    return { 
      success: false, 
      error: errorMessage
    };
  }
}

// Rate limiting (simple in-memory store - use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): { allowed: boolean; resetTime?: number } {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 5; // Max 5 requests per 15 minutes

  const record = rateLimitStore.get(ip);
  
  if (!record || now > record.resetTime) {
    // First request or window expired
    rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs });
    return { allowed: true };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, resetTime: record.resetTime };
  }

  // Increment count
  record.count++;
  rateLimitStore.set(ip, record);
  return { allowed: true };
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';

    // Check rate limit
    const rateLimit = checkRateLimit(ip);
    if (!rateLimit.allowed) {
      const resetTime = rateLimit.resetTime ? new Date(rateLimit.resetTime).toLocaleTimeString() : 'soon';
      return NextResponse.json(
        { 
          success: false, 
          message: `Too many requests. Please try again after ${resetTime}.` 
        },
        { status: 429 }
      );
    }

    // Parse request body
    const body = await request.json();
    
    // Verify reCAPTCHA token
    if (body.recaptchaToken) {
      try {
        const recaptchaResponse = await fetch(`${request.nextUrl.origin}/api/verify-recaptcha`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token: body.recaptchaToken,
            action: 'contact_form'
          }),
        });

        const recaptchaResult = await recaptchaResponse.json();

        if (!recaptchaResult.success) {
          console.warn('❌ reCAPTCHA verification failed for contact form:', {
            error: recaptchaResult.error,
            ip,
            timestamp: new Date().toISOString(),
          });
          
          return NextResponse.json(
            { 
              success: false, 
              message: 'Security verification failed. Please refresh the page and try again.' 
            },
            { status: 400 }
          );
        }

        console.log('✅ reCAPTCHA verification successful for contact form:', {
          score: recaptchaResult.score,
          ip,
          timestamp: new Date().toISOString(),
        });
      } catch (recaptchaError) {
        console.error('❌ reCAPTCHA verification error:', recaptchaError);
        return NextResponse.json(
          { 
            success: false, 
            message: 'Security verification service unavailable. Please try again later.' 
          },
          { status: 500 }
        );
      }
    } else {
      console.warn('⚠️ Contact form submitted without reCAPTCHA token:', {
        ip,
        timestamp: new Date().toISOString(),
      });
    }
    
    // Sanitize inputs
    const formData: ContactFormData = {
      name: sanitizeInput(body.name || ''),
      email: sanitizeInput(body.email || ''),
      subject: sanitizeInput(body.subject || ''),
      message: sanitizeInput(body.message || ''),
      inquiryType: sanitizeInput(body.inquiryType || ''),
      recaptchaToken: body.recaptchaToken
    };

    // Validate form data
    const validation = validateFormData(formData);
    if (!validation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Validation failed', 
          errors: validation.errors 
        },
        { status: 400 }
      );
    }

    // Send email
    const emailResult = await sendEmail(formData);
    
    if (!emailResult.success) {
      console.error('Failed to send contact form email:', emailResult.error);
      return NextResponse.json(
        { 
          success: false, 
          message: emailResult.error || 'Failed to send message. Please try again later or contact us directly.' 
        },
        { status: 500 }
      );
    }

    // Log successful submission
    console.log('✅ Contact form submitted and email sent successfully:', {
      name: formData.name,
      email: formData.email,
      subject: formData.subject,
      inquiryType: formData.inquiryType,
      timestamp: new Date().toISOString(),
      ip
    });

    return NextResponse.json({
      success: true,
      message: 'Thank you for your message! We\'ll get back to you within 24-48 hours.'
    });

  } catch (error) {
    console.error('Contact form API error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        message: 'An unexpected error occurred. Please try again later.' 
      },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { message: 'Method not allowed' },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { message: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { message: 'Method not allowed' },
    { status: 405 }
  );
}