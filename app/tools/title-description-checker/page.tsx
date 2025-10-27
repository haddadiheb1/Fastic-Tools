"use client";

import { Search, Check, X, AlertTriangle, Info } from "lucide-react";
import { useState } from "react";
import ToolLayout from "@/app/components/ToolLayout";

interface AnalysisResult {
  title: {
    length: number;
    lengthStatus: "good" | "warning" | "bad";
    keywordPresent: boolean;
    keywordPosition: number | null;
    suggestions: string[];
  };
  description: {
    length: number;
    lengthStatus: "good" | "warning" | "bad";
    keywordPresent: boolean;
    keywordPosition: number | null;
    suggestions: string[];
  };
  keyword: string;
}

export default function TitleDescriptionChecker() {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");
  const [results, setResults] = useState<AnalysisResult | null>(null);

  // Analyze title and description
  const analyzeTitleDescription = () => {
    if (!title.trim() || !description.trim() || !keyword.trim()) return;

    const keywordLower = keyword.toLowerCase();
    const titleLower = title.toLowerCase();
    const descriptionLower = description.toLowerCase();

    // Title analysis
    const titleLength = title.length;
    let titleLengthStatus: "good" | "warning" | "bad" = "good";
    
    if (titleLength < 30) {
      titleLengthStatus = "warning";
    } else if (titleLength > 60) {
      titleLengthStatus = "bad";
    }
    
    const titleKeywordPresent = titleLower.includes(keywordLower);
    const titleKeywordPosition = titleKeywordPresent ? titleLower.indexOf(keywordLower) : null;
    
    const titleSuggestions: string[] = [];
    
    if (titleLengthStatus === "warning" && titleLength < 30) {
      titleSuggestions.push("Title is too short. Aim for 50-60 characters for optimal visibility in search results.");
    } else if (titleLengthStatus === "bad" && titleLength > 60) {
      titleSuggestions.push("Title is too long. Keep it under 60 characters to prevent truncation in search results.");
    }
    
    if (!titleKeywordPresent) {
      titleSuggestions.push("Primary keyword is missing from the title. Consider including it for better SEO.");
    } else if (titleKeywordPosition !== null && titleKeywordPosition > 30) {
      titleSuggestions.push("Consider moving the primary keyword closer to the beginning of the title.");
    }
    
    if (title === title.toUpperCase()) {
      titleSuggestions.push("Avoid using ALL CAPS in titles as it may appear spammy.");
    }
    
    if ((title.match(/[!?]/g) || []).length > 1) {
      titleSuggestions.push("Reduce excessive punctuation in the title.");
    }
    
    // Description analysis
    const descriptionLength = description.length;
    let descriptionLengthStatus: "good" | "warning" | "bad" = "good";
    
    if (descriptionLength < 120) {
      descriptionLengthStatus = "warning";
    } else if (descriptionLength > 160) {
      descriptionLengthStatus = "bad";
    }
    
    const descriptionKeywordPresent = descriptionLower.includes(keywordLower);
    const descriptionKeywordPosition = descriptionKeywordPresent ? descriptionLower.indexOf(keywordLower) : null;
    
    const descriptionSuggestions: string[] = [];
    
    if (descriptionLengthStatus === "warning" && descriptionLength < 120) {
      descriptionSuggestions.push("Description is too short. Aim for 120-160 characters for optimal visibility in search results.");
    } else if (descriptionLengthStatus === "bad" && descriptionLength > 160) {
      descriptionSuggestions.push("Description is too long. Keep it under 160 characters to prevent truncation in search results.");
    }
    
    if (!descriptionKeywordPresent) {
      descriptionSuggestions.push("Primary keyword is missing from the description. Consider including it for better SEO.");
    } else if (descriptionKeywordPosition !== null && descriptionKeywordPosition > 50) {
      descriptionSuggestions.push("Consider moving the primary keyword closer to the beginning of the description.");
    }
    
    if (!description.includes("call to action") && !description.toLowerCase().includes("learn") && 
        !description.toLowerCase().includes("discover") && !description.toLowerCase().includes("find") && 
        !description.toLowerCase().includes("get") && !description.toLowerCase().includes("read")) {
      descriptionSuggestions.push("Consider adding a call to action in your description to improve click-through rates.");
    }
    
    setResults({
      title: {
        length: titleLength,
        lengthStatus: titleLengthStatus,
        keywordPresent: titleKeywordPresent,
        keywordPosition: titleKeywordPosition,
        suggestions: titleSuggestions
      },
      description: {
        length: descriptionLength,
        lengthStatus: descriptionLengthStatus,
        keywordPresent: descriptionKeywordPresent,
        keywordPosition: descriptionKeywordPosition,
        suggestions: descriptionSuggestions
      },
      keyword
    });
  };

  // Get status color
  const getStatusColor = (status: "good" | "warning" | "bad") => {
    switch (status) {
      case "good": return "text-green-600";
      case "warning": return "text-yellow-600";
      case "bad": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  // Get status icon
  const getStatusIcon = (status: "good" | "warning" | "bad") => {
    switch (status) {
      case "good": return <Check className="h-5 w-5 text-green-600" />;
      case "warning": return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case "bad": return <X className="h-5 w-5 text-red-600" />;
      default: return <Info className="h-5 w-5 text-gray-600" />;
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
        {/* Keyword Input */}
        <div>
          <label htmlFor="keyword" className="block text-sm font-medium text-gray-700 mb-1">
            Primary Keyword or Phrase
          </label>
          <input
            type="text"
            id="keyword"
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
            placeholder="e.g., SEO optimization"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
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

        {/* Analyze Button */}
        <div className="flex justify-center">
          <button
            onClick={analyzeTitleDescription}
            disabled={!title.trim() || !description.trim() || !keyword.trim()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
          >
            Analyze Meta Content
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
            <h3 className="text-lg font-medium text-gray-900">Analysis Results</h3>
            
            {/* Title Analysis */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 bg-gray-50">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Title Analysis
                </h3>
              </div>
              <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                <dl className="sm:divide-y sm:divide-gray-200">
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Length</dt>
                    <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                      <span className={getStatusColor(results.title.lengthStatus)}>
                        {results.title.length} characters
                      </span>
                      <span className="ml-2">
                        {getStatusIcon(results.title.lengthStatus)}
                      </span>
                    </dd>
                  </div>
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Keyword Presence</dt>
                    <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                      <span className={results.title.keywordPresent ? "text-green-600" : "text-red-600"}>
                        {results.title.keywordPresent ? "Present" : "Missing"}
                      </span>
                      <span className="ml-2">
                        {results.title.keywordPresent ? 
                          <Check className="h-5 w-5 text-green-600" /> : 
                          <X className="h-5 w-5 text-red-600" />
                        }
                      </span>
                    </dd>
                  </div>
                  {results.title.keywordPresent && results.title.keywordPosition !== null && (
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Keyword Position</dt>
                      <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                        <span className={results.title.keywordPosition < 30 ? "text-green-600" : "text-yellow-600"}>
                          Character {results.title.keywordPosition + 1}
                          {results.title.keywordPosition < 30 ? " (Good position)" : " (Consider moving earlier)"}
                        </span>
                        <span className="ml-2">
                          {results.title.keywordPosition < 30 ? 
                            <Check className="h-5 w-5 text-green-600" /> : 
                            <AlertTriangle className="h-5 w-5 text-yellow-600" />
                          }
                        </span>
                      </dd>
                    </div>
                  )}
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Suggestions</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {results.title.suggestions.length > 0 ? (
                        <ul className="list-disc pl-5 space-y-1">
                          {results.title.suggestions.map((suggestion, index) => (
                            <li key={index}>{suggestion}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-green-600">No issues found. Your title looks good!</p>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
            
            {/* Description Analysis */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 bg-gray-50">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Description Analysis
                </h3>
              </div>
              <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                <dl className="sm:divide-y sm:divide-gray-200">
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Length</dt>
                    <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                      <span className={getStatusColor(results.description.lengthStatus)}>
                        {results.description.length} characters
                      </span>
                      <span className="ml-2">
                        {getStatusIcon(results.description.lengthStatus)}
                      </span>
                    </dd>
                  </div>
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Keyword Presence</dt>
                    <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                      <span className={results.description.keywordPresent ? "text-green-600" : "text-red-600"}>
                        {results.description.keywordPresent ? "Present" : "Missing"}
                      </span>
                      <span className="ml-2">
                        {results.description.keywordPresent ? 
                          <Check className="h-5 w-5 text-green-600" /> : 
                          <X className="h-5 w-5 text-red-600" />
                        }
                      </span>
                    </dd>
                  </div>
                  {results.description.keywordPresent && results.description.keywordPosition !== null && (
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Keyword Position</dt>
                      <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2 flex items-center">
                        <span className={results.description.keywordPosition < 50 ? "text-green-600" : "text-yellow-600"}>
                          Character {results.description.keywordPosition + 1}
                          {results.description.keywordPosition < 50 ? " (Good position)" : " (Consider moving earlier)"}
                        </span>
                        <span className="ml-2">
                          {results.description.keywordPosition < 50 ? 
                            <Check className="h-5 w-5 text-green-600" /> : 
                            <AlertTriangle className="h-5 w-5 text-yellow-600" />
                          }
                        </span>
                      </dd>
                    </div>
                  )}
                  <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Suggestions</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {results.description.suggestions.length > 0 ? (
                        <ul className="list-disc pl-5 space-y-1">
                          {results.description.suggestions.map((suggestion, index) => (
                            <li key={index}>{suggestion}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-green-600">No issues found. Your description looks good!</p>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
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