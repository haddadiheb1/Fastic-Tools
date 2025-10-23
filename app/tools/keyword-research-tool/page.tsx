"use client";

import { useState } from "react";
import { Search, ArrowRight, TrendingUp, BarChart3 } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

interface KeywordSuggestion {
  keyword: string;
  searchVolume: number;
  difficulty: number;
  cpc: number;
}

export default function KeywordResearchTool() {
  const [keyword, setKeyword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<KeywordSuggestion[]>([]);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) {
      setError("Please enter a keyword");
      return;
    }
    
    setError("");
    setIsLoading(true);
    
    // Simulate API call with mock data
    setTimeout(() => {
      const mockResults = generateMockResults(keyword);
      setResults(mockResults);
      setIsLoading(false);
    }, 1500);
  };

  const generateMockResults = (seed: string): KeywordSuggestion[] => {
    const baseKeywords = [
      `${seed} tools`,
      `best ${seed}`,
      `${seed} software`,
      `${seed} guide`,
      `${seed} tips`,
      `how to use ${seed}`,
      `${seed} for beginners`,
      `${seed} examples`,
      `${seed} tutorial`,
      `${seed} alternatives`,
      `${seed} vs`,
      `free ${seed}`,
      `${seed} online`,
      `${seed} services`,
    ];
    
    return baseKeywords
      .map((kw) => ({
        keyword: kw,
        searchVolume: Math.floor(Math.random() * 10000) + 100,
        difficulty: Math.floor(Math.random() * 100),
        cpc: parseFloat((Math.random() * 5).toFixed(2)),
      }))
      .sort((a, b) => b.searchVolume - a.searchVolume);
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 30) return "text-green-500";
    if (difficulty < 70) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <ToolLayout
      title="Keyword Research Tool"
      description="Discover related keywords and search volume estimates to improve your SEO strategy"
      icon={Search}
      gradient="from-green-500 to-emerald-500"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Enter a Seed Keyword</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Enter a keyword (e.g., SEO, marketing, content)"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md flex items-center justify-center transition-colors disabled:bg-blue-400"
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Researching...
                  </span>
                ) : (
                  <span className="flex items-center">
                    Research Keywords <ArrowRight className="ml-2 h-4 w-4" />
                  </span>
                )}
              </button>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </form>
        </div>

        {results.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Keyword Suggestions</h2>
              <span className="text-sm text-gray-500">
                {results.length} keywords found
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Keyword
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        Search Volume
                      </div>
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <BarChart3 className="h-4 w-4 mr-1" />
                        Difficulty
                      </div>
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CPC ($)
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {results.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {result.keyword}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {result.searchVolume.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center">
                          <span className={`font-medium ${getDifficultyColor(result.difficulty)}`}>
                            {result.difficulty}
                          </span>
                          <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                result.difficulty < 30
                                  ? "bg-green-500"
                                  : result.difficulty < 70
                                  ? "bg-yellow-500"
                                  : "bg-red-500"
                              }`}
                              style={{ width: `${result.difficulty}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        ${result.cpc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="mt-6 bg-blue-50 border border-blue-100 rounded-md p-4">
              <h3 className="text-md font-medium text-blue-800 mb-2">Keyword Research Tips</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Focus on keywords with high search volume and low difficulty for best results</li>
                <li>• Consider user intent behind each keyword to create relevant content</li>
                <li>• Use a mix of short and long-tail keywords in your content strategy</li>
                <li>• Analyze competitor keywords to find untapped opportunities</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}