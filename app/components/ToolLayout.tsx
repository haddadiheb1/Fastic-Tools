"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Home } from "lucide-react";
import AdBanner from "./AdBanner";

interface ToolLayoutProps {
  title: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  children: React.ReactNode;
}

export default function ToolLayout({
  title,
  description,
  icon: Icon,
  gradient,
  children,
}: ToolLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Tools</span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Home className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 md:py-12 flex-grow">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Tool Header */}
            <div className="text-center mb-8">
              <div
                className={`bg-gradient-to-br ${gradient} p-3 md:p-4 rounded-2xl inline-block mb-3 md:mb-4`}
              >
                <Icon className="w-8 h-8 md:w-10 md:h-10 text-white" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 md:mb-3">{title}</h1>
              <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
                {description}
              </p>
            </div>

            {/* Ad Banner - Top */}
            <AdBanner slotId="tool-top" format="horizontal" className="mb-8" />

            {/* Tool Content */}
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100 mb-8">
              {children}
            </div>

            {/* Ad Banner - Bottom */}
            <AdBanner slotId="tool-bottom" format="rectangle" className="mb-8" />

            {/* Try Another Tool Link */}
            <div className="text-center mb-8">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Try another tool
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
