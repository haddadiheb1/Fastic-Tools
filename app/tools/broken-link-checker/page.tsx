'use client';

import { useState } from 'react';
import { Loader2, Plus, Trash2, Download, CheckCircle, XCircle, AlertCircle, Link } from 'lucide-react';
import ToolLayout from '@/app/components/ToolLayout';

interface UrlResult {
  url: string;
  status: number | null;
  statusText: string;
  isValid: boolean;
  errorMessage?: string;
  checked: boolean;
}

export default function BrokenLinkChecker() {
  const [urls, setUrls] = useState<string[]>(['']);
  const [results, setResults] = useState<UrlResult[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [progress, setProgress] = useState(0);

  const addUrl = () => {
    setUrls([...urls, '']);
  };

  const removeUrl = (index: number) => {
    if (urls.length > 1) {
      const newUrls = urls.filter((_, i) => i !== index);
      setUrls(newUrls);
    }
  };

  const updateUrl = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };

  const checkUrls = async () => {
    const validUrls = urls.filter(url => url.trim() !== '');
    
    if (validUrls.length === 0) {
      alert('Please enter at least one URL to check');
      return;
    }

    setIsChecking(true);
    setProgress(0);
    setResults([]);

    try {
      const response = await fetch('/api/broken-link-checker', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls: validUrls }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to check URLs');
      }

      const data = await response.json();
      const results = data.data?.results || [];
      setResults(results);
      
      const brokenCount = results.filter((result: UrlResult) => !result.isValid).length;
      const totalCount = results.length;
      
      if (brokenCount === 0) {
        console.log(`All ${totalCount} URLs are working correctly!`);
      } else {
        console.log(`Found ${brokenCount} broken link${brokenCount > 1 ? 's' : ''} out of ${totalCount} URLs`);
      }
    } catch (error) {
      console.error('Error checking URLs:', error);
      alert(error instanceof Error ? error.message : 'Failed to check URLs');
    } finally {
      setIsChecking(false);
      setProgress(0);
    }
  };

  const clearAll = () => {
    setUrls(['']);
    setResults([]);
    setProgress(0);
  };

  const exportResults = () => {
    if (results.length === 0) {
      alert('No results to export');
      return;
    }

    const csvContent = [
      ['URL', 'Status Code', 'Status Text', 'Valid', 'Error Message'].join(','),
      ...results.map(result => [
        result.url,
        result.status || 'N/A',
        result.statusText,
        result.isValid ? 'Yes' : 'No',
        result.errorMessage || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `broken-links-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('Results exported successfully');
  };

  const getStatusIcon = (result: UrlResult) => {
    if (!result.checked) return null;
    
    if (result.isValid) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    } else {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusBadge = (result: UrlResult) => {
    if (!result.checked) return null;
    
    if (result.isValid) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Working</span>;
    } else {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Broken</span>;
    }
  };

  return (
    <ToolLayout
      title="Broken Link Checker"
      description="Check multiple URLs to identify broken links and ensure your website's integrity."
      icon={Link}
      gradient="from-red-500 to-pink-500"
    >
      <div className="space-y-6">
        {/* URL Input Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-2">URLs to Check</h3>
          <p className="text-gray-600 mb-4">
            Enter the URLs you want to check for broken links. You can add multiple URLs.
          </p>
          
          <div className="space-y-4">
            {urls.map((url, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateUrl(index, e.target.value)}
                  className="flex-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                />
                {urls.length > 1 && (
                  <button
                    onClick={() => removeUrl(index)}
                    disabled={isChecking}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            
            <div className="flex gap-2">
              <button
                onClick={addUrl}
                disabled={isChecking}
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Add URL
              </button>
              
              <button
                onClick={checkUrls}
                disabled={isChecking || urls.every(url => url.trim() === '')}
                className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isChecking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  'Check URLs'
                )}
              </button>
              
              {results.length > 0 && (
                <>
                  <button
                    onClick={exportResults}
                    disabled={isChecking}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    Export CSV
                  </button>
                  
                  <button
                    onClick={clearAll}
                    disabled={isChecking}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    Clear All
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Results Section */}
        {results.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Results</h3>
            <p className="text-gray-600 mb-4">
              Link checking results for {results.length} URL{results.length > 1 ? 's' : ''}
            </p>
            
            <div className="space-y-3">
              {results.map((result, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {getStatusIcon(result)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{result.url}</p>
                      {result.errorMessage && (
                        <p className="text-sm text-red-600">{result.errorMessage}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {result.status && (
                      <span className="text-sm text-gray-500">
                        {result.status}
                      </span>
                    )}
                    {getStatusBadge(result)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="bg-blue-50 p-6 rounded-lg">
          <h3 className="text-lg font-medium text-blue-800 mb-2 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Tips for Link Checking
          </h3>
          <ul className="space-y-2 text-sm text-blue-700">
            <li>• Check your website's links regularly to maintain good user experience</li>
            <li>• Fix broken links promptly to avoid negative SEO impact</li>
            <li>• Consider setting up automated monitoring for critical pages</li>
            <li>• Update or remove outdated links to external resources</li>
            <li>• Use 301 redirects when moving content to new URLs</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}