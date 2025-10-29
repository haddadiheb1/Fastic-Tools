"use client";

import { Mail, AlertTriangle, RefreshCw } from "lucide-react";
import { useState } from "react";
import ToolLayout from "@/app/components/ToolLayout";

interface SubjectLineScore {
  score: number;
  openRate: string;
  spamScore: number;
  spamWords: string[];
  length: number;
  lengthStatus: "good" | "warning" | "bad";
  suggestions: string[];
}

interface ApiResponse {
  subject: string;
  metrics: {
    length: number;
    wordCount: number;
    hasPersonalization: boolean;
    hasEmoji: boolean;
    spamTriggerWords: string[];
    hasAllCaps: boolean;
    hasExcessivePunctuation: boolean;
  };
  score: number;
  rating: string;
  suggestions: string[];
}

export default function EmailSubjectLineTester() {
  const [subjectLine, setSubjectLine] = useState<string>("");
  const [subjectLineB, setSubjectLineB] = useState<string>("");
  const [results, setResults] = useState<SubjectLineScore | null>(null);
  const [resultsB, setResultsB] = useState<SubjectLineScore | null>(null);
  const [showComparison, setShowComparison] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Convert API response to frontend format
  const convertApiResponse = (apiResponse: ApiResponse): SubjectLineScore => {
    const { metrics, score, suggestions } = apiResponse;
    
    // Calculate spam score based on spam trigger words
    const spamScore = Math.min(100, metrics.spamTriggerWords.length * 20);
    
    // Determine length status
    let lengthStatus: "good" | "warning" | "bad" = "good";
    if (metrics.length < 20) {
      lengthStatus = "warning";
    } else if (metrics.length > 70) {
      lengthStatus = "bad";
    }
    
    // Estimate open rate based on score
    let openRate: string;
    if (score >= 80) {
      openRate = `${20 + Math.round(score / 5)}%`;
    } else if (score >= 60) {
      openRate = `${15 + Math.round(score / 5)}%`;
    } else if (score >= 40) {
      openRate = `${10 + Math.round(score / 5)}%`;
    } else {
      openRate = `${5 + Math.round(score / 10)}%`;
    }
    
    return {
      score,
      openRate,
      spamScore,
      spamWords: metrics.spamTriggerWords,
      length: metrics.length,
      lengthStatus,
      suggestions
    };
  };

  // Analyze subject line using API
  const analyzeSubjectLine = async (subject: string): Promise<SubjectLineScore> => {
    const response = await fetch('/api/email-subject-line-tester', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ subject }),
    });

    if (!response.ok) {
      throw new Error('Failed to analyze subject line');
    }

    const data = await response.json();
    return convertApiResponse(data.data);
  };

  // Test subject line
  const testSubjectLine = async () => {
    if (!subjectLine.trim()) return;
    
    setLoading(true);
    setError("");
    
    try {
      const results = await analyzeSubjectLine(subjectLine);
      setResults(results);
      
      if (showComparison && subjectLineB.trim()) {
        const resultsB = await analyzeSubjectLine(subjectLineB);
        setResultsB(resultsB);
      } else {
        setResultsB(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while analyzing the subject line');
      setResults(null);
      setResultsB(null);
    } finally {
      setLoading(false);
    }
  };

  // Toggle A/B testing
  const toggleComparison = () => {
    setShowComparison(!showComparison);
    if (!showComparison) {
      setSubjectLineB("");
      setResultsB(null);
    }
  };

  // Generate alternative subject line
  const generateAlternative = async () => {
    if (!subjectLine.trim()) return;
    
    // Simple transformations for demo purposes
    const transformations = [
      (s: string) => `How to ${s.toLowerCase()}`,
      (s: string) => `${s} - 5 Things You Need to Know`,
      (s: string) => `The Secret to ${s}`,
      (s: string) => `[Guide] ${s}`,
      (s: string) => `${s}? Here's What We Found`,
      (s: string) => `${s.split(" ").slice(0, 3).join(" ")}... (See Inside)`,
      (s: string) => `Quick Question About ${s}`,
      (s: string) => `${s} Made Simple`,
      (s: string) => `${s} - Limited Time Opportunity`,
      (s: string) => `${s} (and Why It Matters)`
    ];
    
    // Pick a random transformation
    const transform = transformations[Math.floor(Math.random() * transformations.length)];
    const alternative = transform(subjectLine);
    
    setSubjectLineB(alternative);
    setShowComparison(true);
    
    // Analyze both subject lines using API
    setLoading(true);
    setError("");
    
    try {
      const [resultsA, resultsB] = await Promise.all([
        analyzeSubjectLine(subjectLine),
        analyzeSubjectLine(alternative)
      ]);
      
      setResults(resultsA);
      setResultsB(resultsB);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while analyzing the subject lines');
      setResults(null);
      setResultsB(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout
      title="Email Subject Line Tester"
      description="Test and optimize your email subject lines for better open rates"
      icon={Mail}
      gradient="from-amber-500 to-yellow-500"
    >
      <div className="space-y-6">
        {/* Subject Line Input */}
        <div>
          <label htmlFor="subject-line" className="block text-sm font-medium text-gray-700 mb-1">
            Enter your email subject line
          </label>
          <input
            type="text"
            id="subject-line"
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
            placeholder="e.g., Last chance to register for our webinar"
            value={subjectLine}
            onChange={(e) => setSubjectLine(e.target.value)}
          />
          <p className="mt-1 text-sm text-gray-500">
            {subjectLine.length} characters
          </p>
        </div>

        {/* A/B Testing Option */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id="ab-testing"
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              checked={showComparison}
              onChange={toggleComparison}
            />
            <label htmlFor="ab-testing" className="ml-2 block text-sm font-medium text-gray-700">
              Enable A/B Testing
            </label>
          </div>
          
          <button
            onClick={generateAlternative}
            disabled={!subjectLine.trim()}
            className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-400"
          >
            <RefreshCw className="mr-1 h-4 w-4" />
            Generate Alternative
          </button>
        </div>

        {/* Second Subject Line (for A/B testing) */}
        {showComparison && (
          <div>
            <label htmlFor="subject-line-b" className="block text-sm font-medium text-gray-700 mb-1">
              Alternative subject line
            </label>
            <input
              type="text"
              id="subject-line-b"
              className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              placeholder="e.g., Don't miss out: Webinar registration closing soon"
              value={subjectLineB}
              onChange={(e) => setSubjectLineB(e.target.value)}
            />
            <p className="mt-1 text-sm text-gray-500">
              {subjectLineB.length} characters
            </p>
          </div>
        )}

        {/* Test Button */}
        <div className="flex justify-center">
          <button
            onClick={testSubjectLine}
            disabled={!subjectLine.trim() || (showComparison && !subjectLineB.trim()) || loading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
          >
            {loading ? "Analyzing..." : `Test Subject Line${showComparison ? "s" : ""}`}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {results && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Analysis Results</h3>
            
            <div className={`grid ${showComparison && resultsB ? "grid-cols-1 md:grid-cols-2 gap-6" : ""}`}>
              {/* Version A Results */}
              <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 bg-gray-50">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    {showComparison ? "Version A" : "Subject Line Analysis"}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500 truncate">
                    {subjectLine}
                  </p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                  <dl className="sm:divide-y sm:divide-gray-200">
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Overall Score</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                        <div className="flex items-center">
                          <span className="text-2xl font-bold mr-2">{results.score}</span>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div 
                              className={`h-2.5 rounded-full ${
                                results.score >= 80 ? "bg-green-600" : 
                                results.score >= 60 ? "bg-yellow-400" : 
                                results.score >= 40 ? "bg-orange-500" : "bg-red-600"
                              }`} 
                              style={{ width: `${results.score}%` }}
                            ></div>
                          </div>
                        </div>
                      </dd>
                    </div>
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Estimated Open Rate</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                        {results.openRate}
                      </dd>
                    </div>
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Spam Score</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                        <div className="flex items-center">
                          <span className={`mr-2 ${results.spamScore > 30 ? "text-red-600 font-bold" : "text-gray-900"}`}>
                            {results.spamScore}%
                          </span>
                          {results.spamScore > 30 && (
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                        {results.spamWords.length > 0 && (
                          <div className="mt-1">
                            <span className="text-xs text-red-600">
                              Potential spam triggers: {results.spamWords.join(", ")}
                            </span>
                          </div>
                        )}
                      </dd>
                    </div>
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Length</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                        <span className={`
                          ${results.lengthStatus === "good" ? "text-green-600" : 
                            results.lengthStatus === "warning" ? "text-yellow-600" : "text-red-600"}
                        `}>
                          {results.length} characters ({
                            results.lengthStatus === "good" ? "Optimal" : 
                            results.lengthStatus === "warning" ? "Could be improved" : "Too long"
                          })
                        </span>
                      </dd>
                    </div>
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">Suggestions</dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                        {results.suggestions.length > 0 ? (
                          <ul className="list-disc pl-5 space-y-1">
                            {results.suggestions.map((suggestion, index) => (
                              <li key={index}>{suggestion}</li>
                            ))}
                          </ul>
                        ) : (
                          <p>No specific suggestions. Your subject line looks good!</p>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
              
              {/* Version B Results */}
              {showComparison && resultsB && (
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                  <div className="px-4 py-5 sm:px-6 bg-gray-50">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Version B
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500 truncate">
                      {subjectLineB}
                    </p>
                  </div>
                  <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                    <dl className="sm:divide-y sm:divide-gray-200">
                      <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Overall Score</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          <div className="flex items-center">
                            <span className="text-2xl font-bold mr-2">{resultsB.score}</span>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                              <div 
                                className={`h-2.5 rounded-full ${
                                  resultsB.score >= 80 ? "bg-green-600" : 
                                  resultsB.score >= 60 ? "bg-yellow-400" : 
                                  resultsB.score >= 40 ? "bg-orange-500" : "bg-red-600"
                                }`} 
                                style={{ width: `${resultsB.score}%` }}
                              ></div>
                            </div>
                          </div>
                        </dd>
                      </div>
                      <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Estimated Open Rate</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          {resultsB.openRate}
                        </dd>
                      </div>
                      <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Spam Score</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          <div className="flex items-center">
                            <span className={`mr-2 ${resultsB.spamScore > 30 ? "text-red-600 font-bold" : "text-gray-900"}`}>
                              {resultsB.spamScore}%
                            </span>
                            {resultsB.spamScore > 30 && (
                              <AlertTriangle className="h-5 w-5 text-red-600" />
                            )}
                          </div>
                          {resultsB.spamWords.length > 0 && (
                            <div className="mt-1">
                              <span className="text-xs text-red-600">
                                Potential spam triggers: {resultsB.spamWords.join(", ")}
                              </span>
                            </div>
                          )}
                        </dd>
                      </div>
                      <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Length</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          <span className={`
                            ${resultsB.lengthStatus === "good" ? "text-green-600" : 
                              resultsB.lengthStatus === "warning" ? "text-yellow-600" : "text-red-600"}
                          `}>
                            {resultsB.length} characters ({
                              resultsB.lengthStatus === "good" ? "Optimal" : 
                              resultsB.lengthStatus === "warning" ? "Could be improved" : "Too long"
                            })
                          </span>
                        </dd>
                      </div>
                      <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Suggestions</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          {resultsB.suggestions.length > 0 ? (
                            <ul className="list-disc pl-5 space-y-1">
                              {resultsB.suggestions.map((suggestion, index) => (
                                <li key={index}>{suggestion}</li>
                              ))}
                            </ul>
                          ) : (
                            <p>No specific suggestions. Your subject line looks good!</p>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}
            </div>
            
            {/* Comparison Summary */}
            {showComparison && resultsB && (
              <div className="bg-blue-50 p-4 rounded-md">
                <h3 className="text-lg font-medium text-blue-800 mb-2">A/B Test Comparison</h3>
                <div className="space-y-2">
                  <p className="text-blue-700">
                    <strong>Winner: {results.score > resultsB.score ? "Version A" : results.score < resultsB.score ? "Version B" : "Tie"}</strong>
                  </p>
                  <p className="text-blue-700">
                    Version A score: {results.score} (Est. open rate: {results.openRate})
                  </p>
                  <p className="text-blue-700">
                    Version B score: {resultsB.score} (Est. open rate: {resultsB.openRate})
                  </p>
                  <p className="text-blue-700">
                    Difference: {Math.abs(results.score - resultsB.score)} points
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tips Section */}
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Email Subject Line Best Practices</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Keep subject lines between 30-50 characters for optimal open rates</li>
            <li>Use personalization when possible (recipient's name, location, etc.)</li>
            <li>Create a sense of urgency without using spam trigger words</li>
            <li>Include numbers when relevant (e.g., "5 Ways to Improve...")</li>
            <li>Ask questions to engage curiosity</li>
            <li>Avoid ALL CAPS and excessive punctuation (!!!, ???)</li>
            <li>Test different subject lines with A/B testing</li>
            <li>Be clear and specific rather than vague or clickbaity</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}