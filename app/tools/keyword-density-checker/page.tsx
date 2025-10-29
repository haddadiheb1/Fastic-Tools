"use client";

import { Hash } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState } from "react";

interface KeywordAnalysis {
  totalWords: number;
  topKeywords: Record<string, { count: number; density: number }>;
  targetKeywordAnalysis: Record<string, { count: number; density: number; status: string }>;
  suggestions: string[];
}

export default function KeywordDensityChecker() {
  const [content, setContent] = useState("");
  const [targetKeywords, setTargetKeywords] = useState("");
  const [analysis, setAnalysis] = useState<KeywordAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const getDensityColor = (density: number) => {
    if (density < 1) return 'text-red-600'
    if (density > 3) return 'text-orange-600'
    return 'text-green-600'
  }

  const getDensityMessage = (density: number) => {
    if (density < 1) return 'Too Low'
    if (density > 3) return 'Too High'
    return 'Optimal'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'text-green-600'
      case 'low': return 'text-red-600'
      case 'high': return 'text-orange-600'
      default: return 'text-gray-600'
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'bg-green-100 text-green-800'
      case 'low': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const analyzeContent = async () => {
    if (!content.trim()) return;
    
    setIsAnalyzing(true);
    setError("");
    
    try {
      const keywordArray = targetKeywords
        .split(',')
        .map(k => k.trim())
        .filter(k => k.length > 0);

      const response = await fetch('/api/keyword-density-checker', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content,
          targetKeywords: keywordArray.length > 0 ? keywordArray : undefined
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze content');
      }

      const data = await response.json();
      setAnalysis(data.data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <ToolLayout
      title="Keyword Density Checker"
      description="Analyze keyword usage and density in your content"
      icon={Hash}
      gradient="from-purple-500 to-pink-500"
    >
      <div className="space-y-6">
        {/* Target Keywords Input */}
        <div>
          <label htmlFor="targetKeywords" className="block text-sm font-medium text-gray-700 mb-1">
            Target Keywords (Optional)
          </label>
          <input
            type="text"
            id="targetKeywords"
            value={targetKeywords}
            onChange={(e) => setTargetKeywords(e.target.value)}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="Enter target keywords separated by commas (e.g., SEO, content marketing, optimization)"
          />
          <p className="text-sm text-gray-500 mt-1">
            Separate multiple keywords with commas for targeted analysis
          </p>
        </div>

        {/* Content Input */}
        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
            Enter or paste your content
          </label>
          <textarea
            id="content"
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="Paste your content here to analyze keyword density..."
          ></textarea>
        </div>

        <div className="flex justify-center">
          <button
            onClick={analyzeContent}
            disabled={!content.trim() || isAnalyzing}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? "Analyzing..." : "Analyze Content"}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isAnalyzing && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600"></div>
            <p className="mt-2 text-gray-600">Analyzing your content...</p>
          </div>
        )}

        {/* Results Display */}
        {!isAnalyzing && analysis && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Analysis Summary</h3>
              <p className="text-gray-700">
                Total words analyzed: <span className="font-semibold">{analysis.totalWords}</span>
              </p>
            </div>

            {/* Target Keywords Analysis */}
            {Object.keys(analysis.targetKeywordAnalysis).length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Target Keywords Analysis</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Keyword
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Count
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Density
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {Object.entries(analysis.targetKeywordAnalysis).map(([keyword, data]) => (
                        <tr key={keyword}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {keyword}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {data.count}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`font-medium ${getStatusColor(data.status)}`}>
                              {data.density.toFixed(2)}%
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(data.status)}`}>
                              {data.status.charAt(0).toUpperCase() + data.status.slice(1)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Top Keywords */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Top Keywords Found</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Keyword
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Count
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Density
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {Object.entries(analysis.topKeywords).map(([keyword, data]) => (
                      <tr key={keyword}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {keyword}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {data.count}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`font-medium ${getDensityColor(data.density)}`}>
                            {data.density.toFixed(2)}%
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`font-medium ${getDensityColor(data.density)}`}>
                            {getDensityMessage(data.density)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Suggestions */}
            {analysis.suggestions.length > 0 && (
              <div className="bg-blue-50 p-4 rounded-md">
                <h3 className="text-lg font-medium text-blue-800 mb-2">Recommendations</h3>
                <ul className="list-disc pl-5 text-blue-700 space-y-1">
                  {analysis.suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">SEO Keyword Density Tips</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Aim for a primary keyword density between 1-3%</li>
            <li>Use secondary keywords at 0.5-1% density</li>
            <li>Include LSI (Latent Semantic Indexing) keywords for better context</li>
            <li>Avoid keyword stuffing (density over 5%) as it can trigger search engine penalties</li>
            <li>Focus on natural, reader-friendly content rather than optimizing solely for density</li>
            <li>Place important keywords in headings, introductions, and conclusions</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}