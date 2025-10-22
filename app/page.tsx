"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Globe,
  Tag,
  FileText,
  Hash,
  Ruler,
  FileCode,
  Settings,
} from "lucide-react";
import AdBanner from "./components/AdBanner";

const tools = [
  {
    id: "meta-tag-generator",
    name: "Meta Tag Generator",
    description: "Generate SEO-friendly meta tags for your website instantly",
    icon: Tag,
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    id: "keyword-density-checker",
    name: "Keyword Density Checker",
    description: "Analyze keyword usage and density in your content",
    icon: Hash,
    gradient: "from-purple-500 to-pink-500",
  },
  {
    id: "word-counter",
    name: "Word Counter",
    description: "Count words, characters, and paragraphs in your text",
    icon: FileText,
    gradient: "from-green-500 to-emerald-500",
  },
  {
    id: "title-description-checker",
    name: "Title & Description Length Checker",
    description: "Ensure your meta titles and descriptions are the perfect length",
    icon: Ruler,
    gradient: "from-orange-500 to-red-500",
  },
  {
    id: "sitemap-generator",
    name: "Sitemap Generator",
    description: "Create XML sitemaps for search engine indexing",
    icon: Globe,
    gradient: "from-indigo-500 to-purple-500",
  },
  {
    id: "robots-txt-generator",
    name: "Robots.txt Generator",
    description: "Generate robots.txt files to control crawler access",
    icon: FileCode,
    gradient: "from-teal-500 to-cyan-500",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-2xl">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Fastic Tools</h1>
              <p className="text-sm text-gray-600">Free Online SEO & Marketing Tools</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 md:mb-16"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Powerful SEO Tools
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to optimize your website and improve your search engine rankings
          </p>
        </motion.div>

        {/* Ad Banner - Top */}
        <AdBanner slotId="home-top" format="horizontal" className="mb-8" />

        {/* Tools Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-16">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="h-full"
            >
              <Link href={`/tools/${tool.id}`} className="h-full block">
                <div className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-4 md:p-6 h-full cursor-pointer border border-gray-100 hover:border-gray-200 hover:-translate-y-1">
                  <div
                    className={`bg-gradient-to-br ${tool.gradient} p-3 rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <tool.icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Ad Banner - Bottom */}
        <AdBanner slotId="home-bottom" format="rectangle" className="mb-8" />
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white/80 backdrop-blur-sm mt-auto">
        <div className="container mx-auto px-4 py-6 md:py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-600 text-sm">
              © 2025 Fastic Tools. All rights reserved.
            </p>
            <div className="flex flex-wrap justify-center md:justify-end gap-4 md:gap-6">
              <Link
                href="/about"
                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                About
              </Link>
              <Link
                href="/contact"
                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                Contact
              </Link>
              <Link
                href="/privacy-policy"
                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-of-service"
                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
