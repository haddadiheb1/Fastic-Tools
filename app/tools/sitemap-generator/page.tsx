"use client";

import { Globe } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState } from "react";

export default function SitemapGenerator() {
  const [url, setUrl] = useState("");
  const [pages, setPages] = useState<string[]>([]);
  const [newPage, setNewPage] = useState("");
  const [frequency, setFrequency] = useState("weekly");
  const [priority, setPriority] = useState("0.8");
  const [generatedSitemap, setGeneratedSitemap] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const addPage = () => {
    if (!newPage.trim()) return;
    setPages([...pages, newPage.trim()]);
    setNewPage("");
  };

  const removePage = (index: number) => {
    const updatedPages = [...pages];
    updatedPages.splice(index, 1);
    setPages(updatedPages);
  };

  const generateSitemap = () => {
    if (!url.trim() || pages.length === 0) return;
    
    setIsGenerating(true);
    
    // Format the base URL correctly
    let baseUrl = url.trim();
    if (!baseUrl.startsWith("http://") && !baseUrl.startsWith("https://")) {
      baseUrl = "https://" + baseUrl;
    }
    if (baseUrl.endsWith("/")) {
      baseUrl = baseUrl.slice(0, -1);
    }
    
    // Generate XML sitemap
    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    sitemap += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    
    // Add homepage
    sitemap += `  <url>\n`;
    sitemap += `    <loc>${baseUrl}/</loc>\n`;
    sitemap += `    <changefreq>${frequency}</changefreq>\n`;
    sitemap += `    <priority>1.0</priority>\n`;
    sitemap += `  </url>\n`;
    
    // Add other pages
    pages.forEach(page => {
      const pageUrl = page.startsWith("/") ? page : "/" + page;
      sitemap += `  <url>\n`;
      sitemap += `    <loc>${baseUrl}${pageUrl}</loc>\n`;
      sitemap += `    <changefreq>${frequency}</changefreq>\n`;
      sitemap += `    <priority>${priority}</priority>\n`;
      sitemap += `  </url>\n`;
    });
    
    sitemap += `</urlset>`;
    
    setGeneratedSitemap(sitemap);
    setIsGenerating(false);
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
      description="Create XML sitemaps for search engine indexing"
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
            placeholder="e.g. example.com"
          />
        </div>

        <div>
          <label htmlFor="pages" className="block text-sm font-medium text-gray-700 mb-1">
            Add Pages
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              id="pages"
              value={newPage}
              onChange={(e) => setNewPage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addPage()}
              className="flex-1 min-w-0 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="e.g. /about, /contact, /blog"
            />
            <button
              onClick={addPage}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Add
            </button>
          </div>
        </div>

        {pages.length > 0 && (
          <div className="bg-gray-50 p-4 rounded-md">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Pages to include:</h3>
            <ul className="space-y-1">
              {pages.map((page, index) => (
                <li key={index} className="flex items-center justify-between text-sm">
                  <span>{page}</span>
                  <button
                    onClick={() => removePage(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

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
            disabled={!url.trim() || pages.length === 0 || isGenerating}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isGenerating ? "Generating..." : "Generate Sitemap"}
          </button>
        </div>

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
          <h3 className="text-lg font-medium text-blue-800 mb-2">Next Steps</h3>
          <ol className="list-decimal pl-5 text-blue-700 space-y-1">
            <li>Download the generated sitemap.xml file</li>
            <li>Upload it to your website's root directory</li>
            <li>Submit your sitemap to Google Search Console and Bing Webmaster Tools</li>
            <li>Add a reference to your sitemap in your robots.txt file:<br />
              <code className="bg-blue-100 px-1 py-0.5 rounded text-blue-800">Sitemap: https://example.com/sitemap.xml</code>
            </li>
          </ol>
        </div>
      </div>
    </ToolLayout>
  );
}