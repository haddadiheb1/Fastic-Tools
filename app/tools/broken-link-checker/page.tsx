"use client";

import { Link, AlertCircle, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import ToolLayout from "@/app/components/ToolLayout";

interface LinkStatus {
  url: string;
  status: number | null;
  statusText: string;
  isValid: boolean;
  errorMessage?: string;
  checked: boolean;
}

export default function BrokenLinkChecker() {
  const [urls, setUrls] = useState<string>("");
  const [results, setResults] = useState<LinkStatus[]>([]);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

  // Check a single URL
  const checkUrl = async (url: string): Promise<LinkStatus> => {
    try {
      // Ensure URL has protocol
      let formattedUrl = url.trim();
      if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
        formattedUrl = "https://" + formattedUrl;
      }

      // Use a proxy or CORS-anywhere service in a real implementation
      // For demo purposes, we'll simulate responses
      const randomStatuses = [200, 200, 200, 200, 301, 302, 404, 500];
      const randomStatus = randomStatuses[Math.floor(Math.random() * randomStatuses.length)];
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
      
      let statusText = "";
      let isValid = false;
      
      switch (randomStatus) {
        case 200:
          statusText = "OK";
          isValid = true;
          break;
        case 301:
          statusText = "Moved Permanently";
          isValid = true;
          break;
        case 302:
          statusText = "Found (Redirect)";
          isValid = true;
          break;
        case 404:
          statusText = "Not Found";
          isValid = false;
          break;
        case 500:
          statusText = "Server Error";
          isValid = false;
          break;
        default:
          statusText = "Unknown";
          isValid = false;
      }

      return {
        url: formattedUrl,
        status: randomStatus,
        statusText,
        isValid,
        checked: true
      };
    } catch (error) {
      return {
        url,
        status: null,
        statusText: "Error",
        isValid: false,
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        checked: true
      };
    }
  };

  // Check all URLs
  const checkAllUrls = async () => {
    if (!urls.trim()) return;
    
    setIsChecking(true);
    setProgress(0);
    
    const urlList = urls
      .split("\n")
      .map(url => url.trim())
      .filter(url => url !== "");
    
    const initialResults: LinkStatus[] = urlList.map(url => ({
      url,
      status: null,
      statusText: "Pending",
      isValid: false,
      checked: false
    }));
    
    setResults(initialResults);
    
    const checkedResults: LinkStatus[] = [];
    
    for (let i = 0; i < urlList.length; i++) {
      const result = await checkUrl(urlList[i]);
      checkedResults.push(result);
      
      // Update progress
      setProgress(Math.round(((i + 1) / urlList.length) * 100));
      setResults([...checkedResults, ...initialResults.slice(i + 1)]);
    }
    
    setIsChecking(false);
  };

  // Export results as CSV
  const exportResults = () => {
    if (results.length === 0) return;
    
    const csvContent = [
      "URL,Status Code,Status Text,Valid",
      ...results.map(result => 
        `"${result.url}",${result.status || ""},${result.statusText},${result.isValid}`
      )
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "broken-links-report.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Clear all results
  const clearResults = () => {
    setUrls("");
    setResults([]);
    setProgress(0);
  };

  return (
    <ToolLayout
      title="Broken Link Checker"
      description="Validate URLs and identify broken links on your website"
      icon={Link}
      gradient="from-red-500 to-orange-500"
    >
      <div className="space-y-6">
        {/* URL Input */}
        <div>
          <label htmlFor="urls" className="block text-sm font-medium text-gray-700 mb-1">
            Enter URLs (one per line)
          </label>
          <textarea
            id="urls"
            rows={5}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
            placeholder="https://example.com/page1&#10;https://example.com/page2&#10;https://example.com/page3"
            value={urls}
            onChange={(e) => setUrls(e.target.value)}
            disabled={isChecking}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={checkAllUrls}
            disabled={isChecking || !urls.trim()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
          >
            {isChecking ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Checking... {progress}%
              </>
            ) : (
              "Check Links"
            )}
          </button>
          
          <button
            onClick={exportResults}
            disabled={results.length === 0 || isChecking}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-300"
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </button>
          
          <button
            onClick={clearResults}
            disabled={results.length === 0 && !urls.trim()}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-400"
          >
            Clear All
          </button>
        </div>

        {/* Results Table */}
        {results.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Results</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      URL
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status Text
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Valid
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {results.map((result, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 max-w-xs truncate">
                        {result.url}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {result.checked ? result.status || "Error" : "Pending..."}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {result.statusText}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {result.checked ? (
                          result.isValid ? (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              Valid
                            </span>
                          ) : (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                              Invalid
                            </span>
                          )
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                            Checking...
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Link Checking Tips</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Regularly check for broken links to maintain good user experience</li>
            <li>Prioritize fixing links in high-traffic pages</li>
            <li>Set up 301 redirects for permanently moved pages</li>
            <li>Consider implementing custom 404 pages with helpful navigation</li>
            <li>Use the export feature to share reports with your team</li>
            <li>For large websites, check links in batches to avoid timeouts</li>
          </ul>
        </div>

        {/* Note about simulation */}
        <div className="bg-yellow-50 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-yellow-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Demo Mode</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  This is a demonstration version that simulates HTTP responses. In a production environment, 
                  this tool would make actual HTTP requests to verify link status.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}