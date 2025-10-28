"use client";

import { Globe } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState } from "react";

export default function SitemapGenerator() {
  const [url, setUrl] = useState("");
  const [maxPages, setMaxPages] = useState(50);
  const [frequency, setFrequency] = useState("weekly");
  const [priority, setPriority] = useState("0.8");
  const [generatedSitemap, setGeneratedSitemap] = useState("");
  const [discoveredPages, setDiscoveredPages] = useState<string[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const generateSitemap = async () => {
    if (!url.trim()) return;
    
    setIsGenerating(true);
    setError("");
    setGeneratedSitemap("");
    setDiscoveredPages([]);
    setTotalPages(0);
    
    try {
      const response = await fetch('/api/sitemap-generator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          siteUrl: url.trim(),
          changefreq: frequency,
          priority: priority,
          maxPages: maxPages,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate sitemap');
      }

      const data = await response.json();
      setGeneratedSitemap(data.data.sitemap);
      setDiscoveredPages(data.data.discoveredPages || []);
      setTotalPages(data.data.totalPages || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadSitemap = () => {
    if (!generatedSitemap) return;
    
    const blob = new Blob([generatedSitemap], { type: "text/xml;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "sitemap.xml");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ToolLayout
      title="Sitemap Generator"
      description="Automatically scan your website and create XML sitemaps for search engine indexing"
      icon={Globe}
      gradient="from-indigo-500 to-purple-500"
    >
      <div className="space-y-6">
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-1">
            Website URL
          </label>
          <input
            type="text"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="e.g. example.com or https://example.com"
          />
          <p className="mt-1 text-sm text-gray-500">
            Enter your website URL and we'll automatically discover all pages
          </p>
        </div>

        <div>
          <label htmlFor="maxPages" className="block text-sm font-medium text-gray-700 mb-1">
            Maximum Pages to Scan
          </label>
          <input
            type="number"
            id="maxPages"
            value={maxPages}
            onChange={(e) => setMaxPages(parseInt(e.target.value) || 50)}
            min="1"
            max="1000"
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
          />
          <p className="mt-1 text-sm text-gray-500">
            Limit the number of pages to crawl (1-1000)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="frequency" className="block text-sm font-medium text-gray-700 mb-1">
              Change Frequency
            </label>
            <select
              id="frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            >
              <option value="always">always</option>
              <option value="hourly">hourly</option>
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
              <option value="monthly">monthly</option>
              <option value="yearly">yearly</option>
              <option value="never">never</option>
            </select>
          </div>
          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            >
              <option value="0.1">0.1 (Very Low)</option>
              <option value="0.3">0.3 (Low)</option>
              <option value="0.5">0.5 (Medium)</option>
              <option value="0.8">0.8 (High)</option>
              <option value="1.0">1.0 (Very High)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={generateSitemap}
            disabled={!url.trim() || isGenerating}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isGenerating ? "Scanning Website..." : "Scan & Generate Sitemap"}
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {discoveredPages.length > 0 && (
          <div className="bg-green-50 p-4 rounded-md">
            <h3 className="text-sm font-medium text-green-800 mb-2">
              Discovered {totalPages} pages:
            </h3>
            <div className="max-h-40 overflow-y-auto">
              <ul className="space-y-1 text-sm text-green-700">
                {discoveredPages.map((page, index) => (
                  <li key={index} className="truncate">{page}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {generatedSitemap && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Generated Sitemap</h3>
            <div className="bg-gray-800 rounded-md p-4 overflow-x-auto">
              <pre className="text-gray-200 text-sm whitespace-pre-wrap">{generatedSitemap}</pre>
            </div>
            <div className="flex justify-end">
              <button
                onClick={downloadSitemap}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Download sitemap.xml
              </button>
            </div>
          </div>
        )}

        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">How it works</h3>
          <ol className="list-decimal pl-5 text-blue-700 space-y-1">
            <li>Enter your website URL</li>
            <li>Our crawler will automatically discover all pages by following links</li>
            <li>Generate and download your sitemap.xml file</li>
            <li>Upload it to your website's root directory</li>
            <li>Submit your sitemap to Google Search Console and Bing Webmaster Tools</li>
          </ol>
        </div>
      </div>
    </ToolLayout>
  );
}