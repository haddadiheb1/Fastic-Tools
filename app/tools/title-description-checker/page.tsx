"use client";

import { Search, Check, X, AlertTriangle, Info } from "lucide-react";
import { useState } from "react";
import ToolLayout from "@/app/components/ToolLayout";

interface ApiAnalysisResult {
  title: {
    text: string;
    length: number;
    wordCount: number;
    isTooShort: boolean;
    isTooLong: boolean;
    isOptimalLength: boolean;
    score: number;
  };
  description: {
    text: string;
    length: number;
    wordCount: number;
    isTooShort: boolean;
    isTooLong: boolean;
    isOptimalLength: boolean;
    score: number;
  };
  keywords?: {
    keywords: Array<{
      keyword: string;
      inTitle: boolean;
      inDescription: boolean;
      titleStartsWithKeyword: boolean;
      descriptionStartsWithKeyword: boolean;
      optimal: boolean;
    }>;
    keywordsInTitle: number;
    keywordsInDescription: number;
    keywordsAtTitleStart: number;
    keywordsAtDescriptionStart: number;
    optimalKeywordUsage: number;
  };
  suggestions: string[];
  overallScore: number;
  rating: string;
}

export default function TitleDescriptionChecker() {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [keywords, setKeywords] = useState<string>("");
  const [results, setResults] = useState<ApiAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  // Analyze title and description using API
  const analyzeTitleDescription = async () => {
    if (!title.trim() || !description.trim()) {
      setError("Both title and description are required");
      return;
    }

    setIsAnalyzing(true);
    setError("");
    setResults(null);

    try {
      const keywordArray = keywords.trim() 
        ? keywords.split(',').map(k => k.trim()).filter(Boolean)
        : undefined;

      const response = await fetch('/api/title-description-checker', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          keywords: keywordArray,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze title and description');
      }

      const data = await response.json();
      setResults(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };



  return (
    <ToolLayout
      title="Title & Description Checker"
      description="Analyze and optimize your SEO meta content for better search visibility"
      icon={Search}
      gradient="from-purple-500 to-indigo-500"
    >
      <div className="space-y-6">
        {/* Keywords Input */}
        <div>
          <label htmlFor="keywords" className="block text-sm font-medium text-gray-700 mb-1">
            Keywords (Optional)
          </label>
          <input
            type="text"
            id="keywords"
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
            placeholder="Enter keywords separated by commas (e.g., SEO, optimization, marketing)..."
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
          <p className="text-sm text-gray-500 mt-1">
            Separate multiple keywords with commas for keyword analysis
          </p>
        </div>

        {/* Title Input */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Meta Title
          </label>
          <input
            type="text"
            id="title"
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
            placeholder="e.g., 10 Proven SEO Optimization Techniques for 2023 | Your Brand"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <p className={`mt-1 text-sm ${
            title.length > 60 ? "text-red-500" : 
            title.length < 30 ? "text-yellow-500" : "text-green-500"
          }`}>
            {title.length} / 60 characters {
              title.length > 60 ? "(Too long)" : 
              title.length < 30 ? "(Too short)" : "(Optimal)"
            }
          </p>
          <div className="mt-2 h-2 w-full bg-gray-200 rounded-full">
            <div 
              className={`h-2 rounded-full ${
                title.length > 60 ? "bg-red-500" : 
                title.length < 30 ? "bg-yellow-500" : "bg-green-500"
              }`} 
              style={{ width: `${Math.min(100, (title.length / 60) * 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Description Input */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Meta Description
          </label>
          <textarea
            id="description"
            rows={3}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
            placeholder="e.g., Discover proven SEO optimization techniques that will boost your website's ranking in 2023. Learn how to implement these strategies today."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <p className={`mt-1 text-sm ${
            description.length > 160 ? "text-red-500" : 
            description.length < 120 ? "text-yellow-500" : "text-green-500"
          }`}>
            {description.length} / 160 characters {
              description.length > 160 ? "(Too long)" : 
              description.length < 120 ? "(Too short)" : "(Optimal)"
            }
          </p>
          <div className="mt-2 h-2 w-full bg-gray-200 rounded-full">
            <div 
              className={`h-2 rounded-full ${
                description.length > 160 ? "bg-red-500" : 
                description.length < 120 ? "bg-yellow-500" : "bg-green-500"
              }`} 
              style={{ width: `${Math.min(100, (description.length / 160) * 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <X className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Analyze Button */}
        <div className="flex justify-center">
          <button
            onClick={analyzeTitleDescription}
            disabled={!title.trim() || !description.trim() || isAnalyzing}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
          >
            <Search className="w-5 h-5 mr-2" />
            {isAnalyzing ? 'Analyzing...' : 'Analyze Meta Content'}
          </button>
        </div>

        {/* SERP Preview */}
        {title && (
          <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">SERP Preview</h3>
            <div className="space-y-1">
              <h4 className="text-xl text-blue-600 font-medium line-clamp-1">
                {title.length > 60 ? `${title.substring(0, 57)}...` : title}
              </h4>
              <p className="text-sm text-green-800">www.yourwebsite.com/page-url</p>
              <p className="text-sm text-gray-600 line-clamp-2">
                {description.length > 160 ? `${description.substring(0, 157)}...` : description}
              </p>
            </div>
          </div>
        )}

        {/* Results Section */}
        {results && (
          <div className="space-y-6">
            {/* Overall Score */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 bg-gray-50">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Overall Analysis
                </h3>
              </div>
              <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                <dl className="sm:divide-y sm:divide-gray-200">
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Overall Score</dt>
                    <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                      <span className={`font-semibold ${
                        results.overallScore >= 80 ? "text-green-600" :
                        results.overallScore >= 60 ? "text-yellow-600" : "text-red-600"
                      }`}>
                        {results.overallScore}/100 ({results.rating})
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
            
            {/* Title Analysis */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 bg-gray-50">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Title Analysis (Score: {results.title.score}/100)
                </h3>
              </div>
              <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                <dl className="sm:divide-y sm:divide-gray-200">
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Length</dt>
                    <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                      <span className={`${
                        results.title.isOptimalLength ? "text-green-600" :
                        results.title.isTooShort || results.title.isTooLong ? "text-red-600" : "text-yellow-600"
                      }`}>
                        {results.title.length} characters ({results.title.wordCount} words)
                      </span>
                      <span className="ml-2">
                        {results.title.isOptimalLength ? 
                          <Check className="h-5 w-5 text-green-600" /> : 
                          <X className="h-5 w-5 text-red-600" />
                        }
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
            
            {/* Description Analysis */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 bg-gray-50">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Description Analysis (Score: {results.description.score}/100)
                </h3>
              </div>
              <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                <dl className="sm:divide-y sm:divide-gray-200">
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Length</dt>
                    <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                      <span className={`${
                        results.description.isOptimalLength ? "text-green-600" :
                        results.description.isTooShort || results.description.isTooLong ? "text-red-600" : "text-yellow-600"
                      }`}>
                        {results.description.length} characters ({results.description.wordCount} words)
                      </span>
                      <span className="ml-2">
                        {results.description.isOptimalLength ? 
                          <Check className="h-5 w-5 text-green-600" /> : 
                          <X className="h-5 w-5 text-red-600" />
                        }
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Keywords Analysis */}
            {results.keywords && (
              <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 bg-gray-50">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Keywords Analysis
                  </h3>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                  <dl className="sm:divide-y sm:divide-gray-200">
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Keywords in Title</dt>
                      <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2">
                        {results.keywords.keywordsInTitle} / {results.keywords.keywords.length}
                      </dd>
                    </div>
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Keywords in Description</dt>
                      <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2">
                        {results.keywords.keywordsInDescription} / {results.keywords.keywords.length}
                      </dd>
                    </div>
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Keyword Details</dt>
                      <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2">
                        <div className="space-y-2">
                          {results.keywords.keywords.map((keyword, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="font-medium">{keyword.keyword}</span>
                              <div className="flex items-center space-x-2">
                                <span className={`text-xs px-2 py-1 rounded ${
                                  keyword.inTitle ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                }`}>
                                  {keyword.inTitle ? "In Title" : "Not in Title"}
                                </span>
                                <span className={`text-xs px-2 py-1 rounded ${
                                  keyword.inDescription ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                }`}>
                                  {keyword.inDescription ? "In Description" : "Not in Description"}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {/* Suggestions */}
            {results.suggestions.length > 0 && (
              <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 bg-gray-50">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Suggestions for Improvement
                  </h3>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                  <div className="py-4 sm:py-5 sm:px-6">
                    <ul className="list-disc pl-5 space-y-2">
                      {results.suggestions.map((suggestion, index) => (
                        <li key={index} className="text-sm text-gray-700">{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tips Section */}
        <div className="bg-purple-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-purple-800 mb-2">SEO Meta Content Best Practices</h3>
          <ul className="list-disc pl-5 text-purple-700 space-y-1">
            <li>Keep titles between 50-60 characters to prevent truncation in search results</li>
            <li>Keep descriptions between 120-160 characters for optimal display</li>
            <li>Include your primary keyword in both title and description</li>
            <li>Place keywords as close to the beginning as possible</li>
            <li>Make titles compelling and descriptive to improve click-through rates</li>
            <li>Include a call to action in your description</li>
            <li>Avoid keyword stuffing and duplicate content</li>
            <li>Ensure meta content accurately reflects page content</li>
            <li>Use unique titles and descriptions for each page</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}