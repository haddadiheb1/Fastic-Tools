"use client";

import { useState } from "react";
import { Link2, AlertCircle, CheckCircle, Loader2, Settings, Copy } from "lucide-react";

interface BrokenLink {
  url: string;
  status_code: number;
  status_text: string;
  parent_page: string;
  error_message?: string;
}

interface LinkCheckResponse {
  total_links: number;
  working_links: number;
  broken_links: BrokenLink[];
  checked_url: string;
  scan_depth: number;
  external_links_checked: boolean;
}

interface CheckSettings {
  max_depth: number;
  max_links: number;
  check_external: boolean;
}

export default function BrokenLinkChecker() {
  const [url, setUrl] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [results, setResults] = useState<LinkCheckResponse | null>(null);
  const [error, setError] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<CheckSettings>({
    max_depth: 2,
    max_links: 100,
    check_external: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate URL
    if (!url) {
      setError("Please enter a URL");
      return;
    }

    try {
      new URL(url);
    } catch (e) {
      setError("Please enter a valid URL (including http:// or https://)");
      return;
    }

    setError("");
    setIsChecking(true);
    setResults(null);
    
    try {
      const response = await fetch("http://localhost:8000/api/v1/link-checker/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: url,
          max_depth: settings.max_depth,
          max_links: settings.max_links,
          check_external: settings.check_external
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to check links");
      }

      const data: LinkCheckResponse = await response.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred while checking links");
    } finally {
      setIsChecking(false);
    }
  };

  const getStatusColor = (statusCode: number) => {
    if (statusCode >= 400 && statusCode < 500) {
      return "text-amber-600";
    } else if (statusCode >= 500) {
      return "text-red-600";
    } else if (statusCode === 0) {
      return "text-gray-600";
    }
    return "text-green-600";
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const exportResults = () => {
    if (!results) return;
    
    const csvContent = [
      "URL,Status Code,Status Text,Parent Page,Error Message",
      ...results.broken_links.map(link => 
        `"${link.url}","${link.status_code}","${link.status_text}","${link.parent_page}","${link.error_message || ""}"`
      )
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `broken-links-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Website URL
          </label>
          <div className="flex">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-l-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
            />
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="px-4 py-3 bg-gray-100 border border-l-0 border-gray-300 hover:bg-gray-200 transition-all"
            >
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
            <button
              type="submit"
              disabled={isChecking}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-r-xl hover:opacity-90 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-70"
            >
              {isChecking ? (
                <span className="flex items-center">
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Checking...
                </span>
              ) : (
                "Check Links"
              )}
            </button>
          </div>
          {error && (
            <p className="mt-2 text-sm text-red-600 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {error}
            </p>
          )}
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Scan Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Max Depth
                </label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={settings.max_depth}
                  onChange={(e) => setSettings({...settings, max_depth: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">How deep to crawl (1-5)</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Max Links
                </label>
                <input
                  type="number"
                  min="10"
                  max="1000"
                  value={settings.max_links}
                  onChange={(e) => setSettings({...settings, max_links: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Maximum links to check</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  External Links
                </label>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.check_external}
                    onChange={(e) => setSettings({...settings, check_external: e.target.checked})}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Check external links</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Loading State */}
      {isChecking && (
        <div className="text-center py-8">
          <Loader2 className="w-10 h-10 mx-auto text-blue-500 animate-spin" />
          <p className="mt-4 text-gray-600">
            Scanning website for broken links...
          </p>
          <p className="text-sm text-gray-500">
            This may take a few moments depending on the size of the website.
          </p>
        </div>
      )}

      {/* Results */}
      {results && !isChecking && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-medium text-gray-900">Link Check Summary</h3>
              {results.broken_links.length > 0 && (
                <button
                  onClick={exportResults}
                  className="text-sm bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-all"
                >
                  Export CSV
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-white p-4 rounded-lg border border-gray-100 text-center">
                <p className="text-sm text-gray-500 mb-1">Total Links</p>
                <p className="text-2xl font-bold text-gray-900">{results.total_links}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-100 text-center">
                <p className="text-sm text-gray-500 mb-1">Working Links</p>
                <p className="text-2xl font-bold text-green-600">{results.working_links}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-100 text-center">
                <p className="text-sm text-gray-500 mb-1">Broken Links</p>
                <p className="text-2xl font-bold text-red-600">{results.broken_links.length}</p>
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <p>• Scan depth: {results.scan_depth} levels</p>
              <p>• External links: {results.external_links_checked ? "Checked" : "Skipped"}</p>
              <p>• Checked URL: {results.checked_url}</p>
            </div>
          </div>

          {/* Broken Links Table */}
          {results.broken_links.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Broken Links Found</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Link URL
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Found On
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {results.broken_links.map((link, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-blue-600 max-w-xs">
                          <div className="truncate">
                            <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                              {link.url}
                            </a>
                          </div>
                          {link.error_message && (
                            <div className="text-xs text-gray-500 mt-1">
                              {link.error_message}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex items-center ${getStatusColor(link.status_code)}`}>
                            <AlertCircle className="w-4 h-4 mr-1" />
                            {link.status_code} {link.status_text}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                          <div className="truncate">
                            <a href={link.parent_page} target="_blank" rel="noopener noreferrer" className="hover:underline">
                              {link.parent_page}
                            </a>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => copyToClipboard(link.url)}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                            title="Copy URL"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Success State */}
          {results.broken_links.length === 0 && (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
              <h3 className="mt-4 text-xl font-medium text-gray-900">
                No broken links found!
              </h3>
              <p className="mt-2 text-gray-600">
                All {results.total_links} links on your website are working properly.
              </p>
            </div>
          )}

          {/* SEO Impact */}
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
            <h3 className="text-lg font-medium text-gray-900 mb-2">SEO Impact</h3>
            <p className="text-gray-600 mb-4">
              Broken links can negatively impact your website's SEO in several ways:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>They create a poor user experience, increasing bounce rates</li>
              <li>Search engines may lower your site's ranking if they encounter too many broken links</li>
              <li>Link equity is wasted when links point to non-existent pages</li>
              <li>Crawl budget is wasted on pages that return errors</li>
            </ul>
            <div className="mt-4 text-sm text-gray-500">
              <p>
                <strong>Recommendation:</strong> Fix broken links promptly to maintain SEO performance and user experience.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}