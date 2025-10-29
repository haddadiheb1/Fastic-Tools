"use client";

import { Tags } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState } from "react";

export default function MetaTagGenerator() {
  const [metaData, setMetaData] = useState({
    title: "",
    description: "",
    keywords: "",
    author: "",
    viewport: "width=device-width, initial-scale=1.0",
    robots: "index, follow",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    ogUrl: "",
    twitterCard: "summary_large_image",
    twitterTitle: "",
    twitterDescription: "",
    twitterImage: "",
  });

  const [generatedCode, setGeneratedCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (field: string, value: string) => {
    setMetaData({ ...metaData, [field]: value });
  };

  const generateMetaTags = async () => {
    if (!metaData.title.trim()) return;

    setLoading(true);
    setError("");
    
    try {
      const response = await fetch("/api/meta-tag-generator", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metaData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate meta tags");
      }

      setGeneratedCode(data.metaTags.metaTagsString);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Meta Tag Generator"
      description="Create optimized meta tags for better SEO"
      icon={Tags}
      gradient="from-purple-500 to-indigo-500"
    >
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Meta Tags</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title (required)
              </label>
              <input
                type="text"
                id="title"
                value={metaData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="Page Title"
              />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description (recommended)
              </label>
              <input
                type="text"
                id="description"
                value={metaData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="Brief description of your page"
              />
            </div>
            <div>
              <label htmlFor="keywords" className="block text-sm font-medium text-gray-700 mb-1">
                Keywords
              </label>
              <input
                type="text"
                id="keywords"
                value={metaData.keywords}
                onChange={(e) => handleInputChange("keywords", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="keyword1, keyword2, keyword3"
              />
            </div>
            <div>
              <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-1">
                Author
              </label>
              <input
                type="text"
                id="author"
                value={metaData.author}
                onChange={(e) => handleInputChange("author", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="Page author"
              />
            </div>
            <div>
              <label htmlFor="viewport" className="block text-sm font-medium text-gray-700 mb-1">
                Viewport
              </label>
              <input
                type="text"
                id="viewport"
                value={metaData.viewport}
                onChange={(e) => handleInputChange("viewport", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              />
            </div>
            <div>
              <label htmlFor="robots" className="block text-sm font-medium text-gray-700 mb-1">
                Robots
              </label>
              <select
                id="robots"
                value={metaData.robots}
                onChange={(e) => handleInputChange("robots", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              >
                <option value="index, follow">index, follow</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Open Graph Meta Tags</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ogTitle" className="block text-sm font-medium text-gray-700 mb-1">
                OG Title (defaults to basic title)
              </label>
              <input
                type="text"
                id="ogTitle"
                value={metaData.ogTitle}
                onChange={(e) => handleInputChange("ogTitle", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="Title for social sharing"
              />
            </div>
            <div>
              <label htmlFor="ogDescription" className="block text-sm font-medium text-gray-700 mb-1">
                OG Description (defaults to basic description)
              </label>
              <input
                type="text"
                id="ogDescription"
                value={metaData.ogDescription}
                onChange={(e) => handleInputChange("ogDescription", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="Description for social sharing"
              />
            </div>
            <div>
              <label htmlFor="ogImage" className="block text-sm font-medium text-gray-700 mb-1">
                OG Image URL
              </label>
              <input
                type="text"
                id="ogImage"
                value={metaData.ogImage}
                onChange={(e) => handleInputChange("ogImage", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <label htmlFor="ogUrl" className="block text-sm font-medium text-gray-700 mb-1">
                OG URL
              </label>
              <input
                type="text"
                id="ogUrl"
                value={metaData.ogUrl}
                onChange={(e) => handleInputChange("ogUrl", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="https://example.com/page"
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Twitter Card Meta Tags</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="twitterCard" className="block text-sm font-medium text-gray-700 mb-1">
                Twitter Card Type
              </label>
              <select
                id="twitterCard"
                value={metaData.twitterCard}
                onChange={(e) => handleInputChange("twitterCard", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              >
                <option value="summary">Summary</option>
                <option value="summary_large_image">Summary with Large Image</option>
                <option value="app">App</option>
                <option value="player">Player</option>
              </select>
            </div>
            <div>
              <label htmlFor="twitterTitle" className="block text-sm font-medium text-gray-700 mb-1">
                Twitter Title (defaults to OG/basic title)
              </label>
              <input
                type="text"
                id="twitterTitle"
                value={metaData.twitterTitle}
                onChange={(e) => handleInputChange("twitterTitle", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="Title for Twitter"
              />
            </div>
            <div>
              <label htmlFor="twitterDescription" className="block text-sm font-medium text-gray-700 mb-1">
                Twitter Description (defaults to OG/basic description)
              </label>
              <input
                type="text"
                id="twitterDescription"
                value={metaData.twitterDescription}
                onChange={(e) => handleInputChange("twitterDescription", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="Description for Twitter"
              />
            </div>
            <div>
              <label htmlFor="twitterImage" className="block text-sm font-medium text-gray-700 mb-1">
                Twitter Image URL (defaults to OG image)
              </label>
              <input
                type="text"
                id="twitterImage"
                value={metaData.twitterImage}
                onChange={(e) => handleInputChange("twitterImage", e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={generateMetaTags}
            disabled={!metaData.title || loading}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? "Generating..." : "Generate Meta Tags"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {generatedCode && (
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Generated Meta Tags</h3>
              <button
                onClick={copyToClipboard}
                className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <pre className="bg-gray-800 text-gray-100 p-4 rounded-md overflow-x-auto text-sm">
              {generatedCode}
            </pre>
          </div>
        )}

        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Meta Tag Best Practices</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Keep titles under 60 characters for optimal display in search results</li>
            <li>Write descriptions between 150-160 characters</li>
            <li>Use high-quality images for social sharing (1200x630px for optimal display)</li>
            <li>Include relevant keywords naturally in titles and descriptions</li>
            <li>Make sure your meta tags accurately represent your page content</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}