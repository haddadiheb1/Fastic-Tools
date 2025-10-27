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

export default function EmailSubjectLineTester() {
  const [subjectLine, setSubjectLine] = useState<string>("");
  const [subjectLineB, setSubjectLineB] = useState<string>("");
  const [results, setResults] = useState<SubjectLineScore | null>(null);
  const [resultsB, setResultsB] = useState<SubjectLineScore | null>(null);
  const [showComparison, setShowComparison] = useState<boolean>(false);

  // Common spam trigger words
  const spamTriggerWords = [
    "free", "guarantee", "guaranteed", "no risk", "winner", "won", "winning",
    "congratulations", "selected", "cash", "prize", "urgent", "act now",
    "limited time", "offer", "special", "discount", "save", "best price",
    "100%", "buy", "clearance", "deal", "direct", "fantastic", "incredible",
    "lowest price", "money", "now", "order", "promise", "purchase", "risk-free",
    "satisfaction", "success", "unlimited", "what are you waiting for", "while supplies last",
    "call now", "click here", "click below", "do it today", "order now", "apply now",
    "buy direct", "cancel", "copy", "earn", "fast cash", "for free", "hidden",
    "investment", "no catch", "no fees", "no obligation", "no purchase necessary",
    "no strings attached", "opportunity", "passwords", "rates", "refinance",
    "removal", "reverses", "sample", "satisfaction", "supplies", "take action",
    "trial", "unlimited", "win", "you have been selected"
  ];

  // Analyze subject line
  const analyzeSubjectLine = (subject: string): SubjectLineScore => {
    // Check length
    const length = subject.length;
    let lengthStatus: "good" | "warning" | "bad" = "good";
    
    if (length < 20) {
      lengthStatus = "warning";
    } else if (length > 60) {
      lengthStatus = "bad";
    }
    
    // Check for spam words
    const words = subject.toLowerCase().split(/\s+/);
    const spamWords = words.filter(word => 
      spamTriggerWords.some(spamWord => 
        spamWord.includes(" ") 
          ? subject.toLowerCase().includes(spamWord) 
          : word === spamWord
      )
    );
    
    // Calculate spam score (0-100)
    const spamScore = Math.min(100, Math.round((spamWords.length / words.length) * 100) + (spamWords.length * 10));
    
    // Calculate overall score (0-100)
    let score = 100;
    
    // Deduct for spam words
    score -= spamScore * 0.5;
    
    // Deduct for length issues
    if (lengthStatus === "warning") {
      score -= 10;
    } else if (lengthStatus === "bad") {
      score -= 20;
    }
    
    // Deduct for ALL CAPS
    if (subject === subject.toUpperCase() && subject.length > 10) {
      score -= 15;
    }
    
    // Deduct for excessive punctuation
    const exclamationCount = (subject.match(/!/g) || []).length;
    const questionCount = (subject.match(/\?/g) || []).length;
    
    if (exclamationCount > 1) {
      score -= exclamationCount * 5;
    }
    
    if (questionCount > 1) {
      score -= questionCount * 3;
    }
    
    // Ensure score is between 0-100
    score = Math.max(0, Math.min(100, Math.round(score)));
    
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
    
    // Generate suggestions
    const suggestions: string[] = [];
    
    if (spamWords.length > 0) {
      suggestions.push(`Consider removing spam trigger words: ${spamWords.join(", ")}`);
    }
    
    if (lengthStatus === "warning" && length < 20) {
      suggestions.push("Subject line is too short. Aim for 30-50 characters for optimal open rates.");
    } else if (lengthStatus === "bad" && length > 60) {
      suggestions.push("Subject line is too long. Keep it under 60 characters to prevent truncation in email clients.");
    }
    
    if (subject === subject.toUpperCase() && subject.length > 10) {
      suggestions.push("Avoid using ALL CAPS as it may trigger spam filters and appears like shouting.");
    }
    
    if (exclamationCount > 1) {
      suggestions.push("Reduce the number of exclamation marks to avoid triggering spam filters.");
    }
    
    if (!subject.match(/[0-9]/)) {
      suggestions.push("Consider adding a number to increase open rates (e.g., '5 ways to...' or '3 tips for...').");
    }
    
    if (!subject.toLowerCase().includes("you") && !subject.toLowerCase().includes("your")) {
      suggestions.push("Add personalization by using words like 'you' or 'your' to increase engagement.");
    }
    
    return {
      score,
      openRate,
      spamScore,
      spamWords,
      length,
      lengthStatus,
      suggestions
    };
  };

  // Test subject line
  const testSubjectLine = () => {
    if (!subjectLine.trim()) return;
    
    const results = analyzeSubjectLine(subjectLine);
    setResults(results);
    
    if (showComparison && subjectLineB.trim()) {
      const resultsB = analyzeSubjectLine(subjectLineB);
      setResultsB(resultsB);
    } else {
      setResultsB(null);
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
  const generateAlternative = () => {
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
    
    // Analyze both subject lines
    setResults(analyzeSubjectLine(subjectLine));
    setResultsB(analyzeSubjectLine(alternative));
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
            disabled={!subjectLine.trim() || (showComparison && !subjectLineB.trim())}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
          >
            Test Subject Line{showComparison ? "s" : ""}
          </button>
        </div>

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