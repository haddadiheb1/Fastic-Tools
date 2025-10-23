"use client";

import { useState } from "react";
import { Link2, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import ToolLayout from "../../components/ToolLayout";

export default function BrokenLinkChecker() {
  const [url, setUrl] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [results, setResults] = useState<null | {
    checkedLinks: number;
    brokenLinks: Array<{
      url: string;
      statusCode: number;
      statusText: string;
      parentPage: string;
    }>;
    workingLinks: number;
  }>(null);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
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
    
    // Simulate checking links (in a real implementation, this would call an API)
    setTimeout(() => {
      // Mock results for UI demonstration
      const mockResults = {
        checkedLinks: 24,
        brokenLinks: [
          {
            url: "https://example.com/broken-page",
            statusCode: 404,
            statusText: "Not Found",
            parentPage: url + "/about"
          },
          {
            url: "https://example.com/old-blog",
            statusCode: 410,
            statusText: "Gone",
            parentPage: url + "/blog"
          },
          {
            url: "https://external-site.com/resource",
            statusCode: 500,
            statusText: "Internal Server Error",
            parentPage: url + "/resources"
          }
        ],
        workingLinks: 21
      };
      
      setResults(mockResults);
      setIsChecking(false);
    }, 2000);
  };

  const getStatusColor = (statusCode: number) => {
    if (statusCode >= 400 && statusCode < 500) {
      return "text-amber-600";
    } else if (statusCode >= 500) {
      return "text-red-600";
    }
    return "text-green-600";
  };

  return (
    <ToolLayout
      title="Broken Link Checker"
      description="Scan your website for broken links that hurt SEO and user experience"
      icon={Link2}
      gradient="from-blue-600 to-indigo-600"
    >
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
              <h3 className="text-lg font-medium text-gray-900 mb-4">Link Check Summary</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg border border-gray-100 text-center">
                  <p className="text-sm text-gray-500 mb-1">Total Links</p>
                  <p className="text-2xl font-bold text-gray-900">{results.checkedLinks}</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-100 text-center">
                  <p className="text-sm text-gray-500 mb-1">Working Links</p>
                  <p className="text-2xl font-bold text-green-600">{results.workingLinks}</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-100 text-center">
                  <p className="text-sm text-gray-500 mb-1">Broken Links</p>
                  <p className="text-2xl font-bold text-red-600">{results.brokenLinks.length}</p>
                </div>
              </div>
            </div>

            {/* Broken Links Table */}
            {results.brokenLinks.length > 0 && (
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
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {results.brokenLinks.map((link, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 truncate max-w-xs">
                            <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                              {link.url}
                            </a>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`inline-flex items-center ${getStatusColor(link.statusCode)}`}>
                              <AlertCircle className="w-4 h-4 mr-1" />
                              {link.statusCode} {link.statusText}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 truncate max-w-xs">
                            {link.parentPage}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Working Links Summary */}
            {results.brokenLinks.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
                <h3 className="mt-4 text-xl font-medium text-gray-900">
                  No broken links found!
                </h3>
                <p className="mt-2 text-gray-600">
                  All {results.checkedLinks} links on your website are working properly.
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
    </ToolLayout>
  );
}