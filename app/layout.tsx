import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import AdSenseScript from "./components/AdSenseScript";
import ResponsiveNavbar from "./components/ResponsiveNavbar";
import Footer from "./components/Footer";
import { ReCaptchaProvider } from "./components/ReCaptchaProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: "Fastic Tools - Free Online SEO & Marketing Tools",
  description: "A comprehensive collection of free SEO and marketing tools to help optimize your website and improve search rankings.",
  metadataBase: new URL("https://fastictools.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Fastic Tools - Free Online SEO & Marketing Tools",
    description: "A comprehensive collection of free SEO and marketing tools to help optimize your website and improve search rankings.",
    siteName: "Fastic Tools",
    images: [
      {
        url: "https://fastic-tools.com/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Fastic Tools",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
        suppressHydrationWarning={true}
      >
        <ReCaptchaProvider>
          <AdSenseScript />
          <ResponsiveNavbar />
          <div className="pt-16 flex-1">
            {children}
          </div>
          <Footer />
        </ReCaptchaProvider>
      </body>
    </html>
  );
}
