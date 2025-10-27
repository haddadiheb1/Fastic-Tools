"use client";

import { Hash } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState } from "react";

export default function KeywordDensityChecker() {
  const [content, setContent] = useState("");
  const [results, setResults] = useState<{keyword: string; count: number; density: number}[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeContent = () => {
    if (!content.trim()) return;
    
    setIsAnalyzing(true);
    
    // Process content
    const text = content.toLowerCase();
    const words = text.match(/\b(\w+)\b/g) || [];
    const totalWords = words.length;
    
    // Count word frequency
    const wordCount: {[key: string]: number} = {};
    words.forEach(word => {
      if (word.length < 3) return; // Skip very short words
      wordCount[word] = (wordCount[word] || 0) + 1;
    });
    
    // Convert to array and sort by frequency
    const sortedResults = Object.entries(wordCount)
      .map(([keyword, count]) => ({
        keyword,
        count,
        density: (count / totalWords) * 100
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20); // Top 20 keywords
    
    setResults(sortedResults);
    setIsAnalyzing(false);
  };

  const getDensityColor = (density: number) => {
    if (density < 1) return "text-gray-600";
    if (density < 2) return "text-green-600";
    if (density < 3.5) return "text-blue-600";
    if (density < 5) return "text-yellow-600";
    return "text-red-600";
  };

  const getDensityMessage = (density: number) => {
    if (density < 1) return "Too low";
    if (density < 2) return "Good";
    if (density < 3.5) return "Optimal";
    if (density < 5) return "High";
    return "Too high";
  };

  return (
    <ToolLayout
      title="Keyword Density Checker"
      description="Analyze keyword usage and density in your content"
      icon={Hash}
      gradient="from-purple-500 to-pink-500"
    >
      <div className="space-y-6">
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

        {isAnalyzing && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600"></div>
            <p className="mt-2 text-gray-600">Analyzing your content...</p>
          </div>
        )}

        {!isAnalyzing && results.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Keyword Density Analysis</h3>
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
                  {results.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.keyword}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.count}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`font-medium ${getDensityColor(item.density)}`}>
                          {item.density.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`font-medium ${getDensityColor(item.density)}`}>
                          {getDensityMessage(item.density)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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