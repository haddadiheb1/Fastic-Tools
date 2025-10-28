"use client";

import { Link } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState } from "react";

export default function UrlShortener() {
  const [longUrl, setLongUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [shortenedUrl, setShortenedUrl] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Array<{ original: string; shortened: string; date: string }>>([]);

  const shortenUrl = async () => {
    // Reset states
    setError("");
    setShortenedUrl("");
    setLoading(true);
    
    // Basic validation
    if (!longUrl) {
      setError("Please enter a URL to shorten");
      setLoading(false);
      return;
    }
    
    try {
      // Simple URL validation
      new URL(longUrl);
      
      // Call the backend API
      const response = await fetch('/api/url-shortener', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: longUrl,
          customSlug: customAlias || undefined
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to shorten URL');
      }
      
      setShortenedUrl(data.data.shortUrl);
      
      // Add to history
      const now = new Date();
      setHistory([
        {
          original: longUrl,
          shortened: data.data.shortUrl,
          date: now.toLocaleString(),
        },
        ...history,
      ]);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to shorten URL");
    } finally {
      setLoading(false);
    }
  };
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortenedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <ToolLayout
      title="URL Shortener"
      description="Create shorter, shareable links"
      icon={Link}
      gradient="from-cyan-500 to-blue-500"
    >
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Shorten Your URL</h3>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="longUrl" className="block text-sm font-medium text-gray-700 mb-1">
                Long URL
              </label>
              <input
                type="url"
                id="longUrl"
                value={longUrl}
                onChange={(e) => setLongUrl(e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="https://example.com/very/long/url/that/needs/shortening"
              />
            </div>
            
            <div>
              <label htmlFor="customAlias" className="block text-sm font-medium text-gray-700 mb-1">
                Custom Alias (optional)
              </label>
              <input
                type="text"
                id="customAlias"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                placeholder="my-custom-url"
              />
              <p className="mt-1 text-sm text-gray-500">
                Leave blank to generate a random short URL
              </p>
            </div>
            
            {error && (
              <div className="rounded-md bg-red-50 p-4">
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
            
            <div className="flex justify-end">
              <button
                onClick={shortenUrl}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                {loading ? "Shortening..." : "Shorten URL"}
              </button>
            </div>
          </div>
        </div>
        
        {shortenedUrl && (
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h3 className="text-lg font-medium text-green-800 mb-4">Your Shortened URL</h3>
            <div className="flex items-center">
              <input
                type="text"
                readOnly
                value={shortenedUrl}
                className="block w-full rounded-md border border-green-300 bg-green-50 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2"
              />
              <button
                onClick={copyToClipboard}
                className="ml-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <p className="mt-2 text-sm text-green-700">
              Your shortened URL is ready to share!
            </p>
          </div>
        )}
        
        {history.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">URL History</h3>
              <button
                onClick={clearHistory}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Clear History
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Original URL
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Shortened URL
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {history.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">
                        {item.original}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:text-blue-800">
                        <a href={item.shortened} target="_blank" rel="noopener noreferrer">
                          {item.shortened}
                        </a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">URL Shortening Tips</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Use custom aliases for branded, memorable links</li>
            <li>Short URLs are ideal for social media posts with character limits</li>
            <li>Consider using UTM parameters for tracking before shortening</li>
            <li>Test your shortened URLs before sharing widely</li>
            <li>For important links, consider using a premium URL shortening service</li>
          </ul>
          <p className="mt-3 text-sm text-blue-600">
            Note: This is a demonstration tool. In a production environment, shortened URLs would be stored in a database and remain accessible permanently.
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}