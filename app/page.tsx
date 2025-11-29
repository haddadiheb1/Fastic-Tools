"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
  Globe,
  Tag,
  FileText,
  Hash,
  Ruler,
  FileCode,
  Settings,
  Code,
  Link2,
  Search,
  Eye,
  BookOpen,
  Calendar,
  MessageSquare,
  Mail,
} from "lucide-react";
import AdBanner from "./components/AdBanner";

const tools = [
  {
    id: "schema-markup-generator",
    name: "Schema Markup Generator",
    description: "Create structured data markup for better search engine visibility",
    icon: Code,
    gradient: "from-purple-500 to-indigo-500",
  },
  {
    id: "broken-link-checker",
    name: "Broken Link Checker",
    description: "Scan your website for broken links that hurt SEO and user experience",
    icon: Link2,
    gradient: "from-blue-600 to-indigo-600",
  },
  {
    id: "serp-preview-tool",
    name: "SERP Preview Tool",
    description: "See how your page will appear in Google search results",
    icon: Eye,
    gradient: "from-orange-500 to-amber-500",
  },
  {
    id: "headline-analyzer",
    name: "Headline Analyzer",
    description: "Score headlines for engagement potential and get improvement suggestions",
    icon: FileText,
    gradient: "from-purple-500 to-pink-500",
  },
  {
    id: "readability-checker",
    name: "Readability Checker",
    description: "Analyze content for readability scores and get improvement suggestions",
    icon: BookOpen,
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    id: "social-media-caption-generator",
    name: "Social Media Caption Generator",
    description: "Create engaging captions for social posts",
    icon: MessageSquare,
    gradient: "from-pink-500 to-rose-500",
  },
  {
    id: "email-subject-line-tester",
    name: "Email Subject Line Tester",
    description: "Test effectiveness of email subject lines",
    icon: Mail,
    gradient: "from-amber-500 to-yellow-500",
  },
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
    name: "Title & Description Checker",
    description: "Analyze SEO meta content effectiveness and keyword placement",
    icon: Search,
    gradient: "from-purple-500 to-indigo-500",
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
  {
    id: "lorem-ipsum-generator",
    name: "Lorem Ipsum Generator",
    description: "Generate placeholder text for your designs and layouts",
    icon: FileText,
    gradient: "from-gray-500 to-gray-700",
  },
  {
    id: "url-shortener",
    name: "URL Shortener",
    description: "Create shorter, more manageable links for sharing",
    icon: Link2,
    gradient: "from-blue-500 to-sky-500",
  },
];

// Category content mapping
const categoryContent = {
  all: {
    title: "Powerful SEO Tools",
    description: "Everything you need to optimize your website and improve your search engine rankings"
  },
  seo: {
    title: "SEO Optimization Tools",
    description: "Comprehensive SEO tools to boost your search engine rankings and visibility"
  },
  content: {
    title: "Content Creation Tools", 
    description: "Professional tools to create, analyze, and optimize your content for maximum impact"
  },
  social: {
    title: "Social Media & Email Tools",
    description: "Powerful tools to enhance your social media presence and email marketing campaigns"
  }
};

// Tool categories
const toolCategories = [
  {
    id: "seo",
    name: "SEO Tools",
    icon: Globe,
    tools: tools.filter(tool => 
      ["schema-markup-generator", "broken-link-checker", 
       "serp-preview-tool", "meta-tag-generator", "keyword-density-checker", 
       "sitemap-generator", "robots-txt-generator", "title-description-checker", "url-shortener"].includes(tool.id)
    )
  },
  {
    id: "content",
    name: "Content Tools",
    icon: FileText,
    tools: tools.filter(tool => 
      ["headline-analyzer", "readability-checker", 
       "word-counter", "lorem-ipsum-generator"].includes(tool.id)
    )
  },
  {
    id: "social",
    name: "Social & Email",
    icon: MessageSquare,
    tools: tools.filter(tool => 
      ["social-media-caption-generator", "email-subject-line-tester"].includes(tool.id)
    )
  }
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string | null>("seo");
  const [displayedTools, setDisplayedTools] = useState(
    tools.filter(tool => 
      ["schema-markup-generator", "broken-link-checker", 
       "serp-preview-tool", "meta-tag-generator", "keyword-density-checker", 
       "sitemap-generator", "robots-txt-generator", "title-description-checker", "url-shortener"].includes(tool.id)
    )
  );

  useEffect(() => {
    // Get category from URL if present
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category) {
      filterTools(category);
    } else {
      // Default to SEO tools if no category is specified
      filterTools("seo");
    }
  }, []);

  // Add this effect to handle URL changes while on the page
  useEffect(() => {
    const handleRouteChange = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const category = urlParams.get('category');
      filterTools(category);
    };

    // Listen for popstate events (browser back/forward)
    window.addEventListener('popstate', handleRouteChange);

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  // Get current category content
  const getCurrentContent = () => {
    const categoryKey = activeCategory || 'seo';
    return categoryContent[categoryKey as keyof typeof categoryContent] || categoryContent.seo;
  };

  const filterTools = (categoryId: string | null) => {
    setActiveCategory(categoryId);
    
    if (!categoryId) {
      // Default to SEO tools when no category is specified
      const seoTools = tools.filter(tool => 
        ["schema-markup-generator", "broken-link-checker", 
         "serp-preview-tool", "meta-tag-generator", "keyword-density-checker", 
         "sitemap-generator", "robots-txt-generator", "title-description-checker", "url-shortener"].includes(tool.id)
      );
      setDisplayedTools(seoTools);
    } else {
      const filtered = tools.filter(tool => {
        if (categoryId === "seo") {
          return ["schema-markup-generator", "broken-link-checker", 
                 "serp-preview-tool", "meta-tag-generator", "keyword-density-checker", 
                 "sitemap-generator", "robots-txt-generator", "title-description-checker", "url-shortener"].includes(tool.id);
        } else if (categoryId === "content") {
          return ["headline-analyzer", "readability-checker", 
                 "word-counter", "lorem-ipsum-generator"].includes(tool.id);
        } else if (categoryId === "social") {
          return ["social-media-caption-generator", "email-subject-line-tester"].includes(tool.id);
        }
        return false;
      });
      setDisplayedTools(filtered);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 md:mb-12"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            {getCurrentContent().title}
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
            {getCurrentContent().description}
          </p>
        </motion.div>

        {/* Ad Banner - Top */}
        <AdBanner slotId="home-top" format="horizontal" className="mb-8" />

        {/* Tools Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-16">
          {displayedTools.map((tool, index) => (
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
    </div>
  );
}
