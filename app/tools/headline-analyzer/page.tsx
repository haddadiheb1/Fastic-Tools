"use client";

import { FileText } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState } from "react";

interface HeadlineAnalysis {
  metrics: {
    wordCount: number;
    charCount: number;
    emotionalWords: number;
    powerWords: number;
    commonWords: number;
    sentiment: string;
    targetAudience: string;
    headlineType: string;
  };
  scores: {
    overallScore: number;
    lengthScore: number;
    wordBalanceScore: number;
    emotionScore: number;
    powerScore: number;
    uncommonScore: number;
    clickworthiness: number;
    emotionalImpact: number;
    clarity: number;
    urgency: number;
    curiosity: number;
    specificity: number;
  };
  insights: string[];
  suggestions: string[];
  strengths: string[];
  weaknesses: string[];
  improvementPotential: string;
  suggestedHeadlines: {
    headline: string;
    reason: string;
    score: number;
  }[];
}

export default function HeadlineAnalyzer() {
  const [headline, setHeadline] = useState("");
  const [analysis, setAnalysis] = useState<HeadlineAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeHeadline = async () => {
    if (!headline.trim()) {
      setAnalysis(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/headline-analyzer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ headline: headline.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze headline');
      }

      setAnalysis(data.data);
    } catch (err: any) {
      console.error('Error analyzing headline:', err);
      setError(err.message || 'Failed to analyze headline. Please try again.');
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  };

  const handleHeadlineChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHeadline(e.target.value);
    if (!e.target.value.trim()) {
      setAnalysis(null);
      setError(null);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-lime-600";
    if (score >= 40) return "text-yellow-600";
    if (score >= 20) return "text-orange-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent!";
    if (score >= 60) return "Good";
    if (score >= 40) return "Average";
    if (score >= 20) return "Below Average";
    return "Poor";
  };

  return (
    <ToolLayout
      title="Headline Analyzer"
      description="AI-powered headline analysis for maximum engagement and click-through rates"
      icon={FileText}
      gradient="from-purple-500 to-pink-500"
    >
      <div className="space-y-6">
        {/* Input Section */}
        <div>
          <label htmlFor="headline" className="block text-sm font-medium text-gray-700 mb-1">
            Enter your headline
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              id="headline"
              value={headline}
              onChange={handleHeadlineChange}
              className="flex-1 rounded-md border border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm p-3"
              placeholder="e.g. 10 Proven Ways to Boost Your Website Traffic"
              maxLength={200}
            />
            <button
              onClick={analyzeHeadline}
              disabled={!headline.trim() || loading}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-md hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Analyzing...</span>
                </div>
              ) : (
                'Analyze'
              )}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Maximum 200 characters
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <h3 className="text-sm font-medium text-red-800">Analysis Error</h3>
            </div>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <>
            {/* Overall Score */}
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <div className="inline-block rounded-full w-32 h-32 border-8 border-gray-200 relative mb-4">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-3xl font-bold ${getScoreColor(analysis.scores.overallScore)}`}>
                    {analysis.scores.overallScore}
                  </span>
                </div>
              </div>
              <h3 className="text-xl font-medium text-gray-900">
                {getScoreLabel(analysis.scores.overallScore)}
              </h3>
              <p className="text-gray-600 mt-1">
                {analysis.metrics.sentiment} sentiment • {analysis.metrics.headlineType}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Target Audience: {analysis.metrics.targetAudience}
              </p>
            </div>

            {/* Detailed Scores */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 text-center">
                <div className={`text-2xl font-bold ${getScoreColor(analysis.scores.clickworthiness)}`}>
                  {analysis.scores.clickworthiness}
                </div>
                <div className="text-sm text-gray-600 mt-1">Clickworthiness</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 text-center">
                <div className={`text-2xl font-bold ${getScoreColor(analysis.scores.emotionalImpact)}`}>
                  {analysis.scores.emotionalImpact}
                </div>
                <div className="text-sm text-gray-600 mt-1">Emotional Impact</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 text-center">
                <div className={`text-2xl font-bold ${getScoreColor(analysis.scores.clarity)}`}>
                  {analysis.scores.clarity}
                </div>
                <div className="text-sm text-gray-600 mt-1">Clarity</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 text-center">
                <div className={`text-2xl font-bold ${getScoreColor(analysis.scores.urgency)}`}>
                  {analysis.scores.urgency}
                </div>
                <div className="text-sm text-gray-600 mt-1">Urgency</div>
              </div>
            </div>

            {/* Metrics and Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Basic Metrics */}
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h3 className="font-medium text-gray-900 mb-4">Headline Metrics</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Word Count:</span>
                    <span className="font-medium">{analysis.metrics.wordCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Character Count:</span>
                    <span className="font-medium">{analysis.metrics.charCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Emotional Words:</span>
                    <span className="font-medium">{analysis.metrics.emotionalWords}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Power Words:</span>
                    <span className="font-medium">{analysis.metrics.powerWords}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Common Words:</span>
                    <span className="font-medium">{analysis.metrics.commonWords}</span>
                  </div>
                </div>
              </div>

              {/* AI Insights */}
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h3 className="font-medium text-gray-900 mb-4">AI Insights</h3>
                <div className="space-y-2">
                  {analysis.insights.map((insight, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                      <p className="text-sm text-gray-700">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Strengths and Weaknesses */}
            {(analysis.strengths.length > 0 || analysis.weaknesses.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {analysis.strengths.length > 0 && (
                  <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                    <h3 className="font-medium text-green-800 mb-3">Strengths</h3>
                    <div className="space-y-2">
                      {analysis.strengths.map((strength, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <div className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                          <p className="text-sm text-green-700">{strength}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analysis.weaknesses.length > 0 && (
                  <div className="bg-red-50 p-6 rounded-lg border border-red-200">
                    <h3 className="font-medium text-red-800 mb-3">Areas for Improvement</h3>
                    <div className="space-y-2">
                      {analysis.weaknesses.map((weakness, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <div className="w-1.5 h-1.5 bg-red-600 rounded-full mt-2 flex-shrink-0"></div>
                          <p className="text-sm text-red-700">{weakness}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AI Suggested Headlines */}
            {analysis.suggestedHeadlines && analysis.suggestedHeadlines.length > 0 && (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-lg border border-purple-200">
                <h3 className="font-medium text-purple-800 mb-4 flex items-center">
                  <span className="mr-2">🤖</span>
                  AI-Generated Headline Suggestions
                </h3>
                <div className="space-y-4">
                  {analysis.suggestedHeadlines.map((suggestion, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg border border-purple-100 hover:border-purple-300 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900 flex-1 mr-4">
                          "{suggestion.headline}"
                        </h4>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            suggestion.score >= 80 ? 'bg-green-100 text-green-800' :
                            suggestion.score >= 60 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {suggestion.score}/100
                          </span>
                          <button
                            onClick={() => setHeadline(suggestion.headline)}
                            className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors"
                          >
                            Use This
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 italic">
                        💡 {suggestion.reason}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                        <span>
                          {suggestion.score > analysis.scores.overallScore ? (
                            <span className="text-green-600 font-medium">
                              +{suggestion.score - analysis.scores.overallScore} points improvement
                            </span>
                          ) : suggestion.score === analysis.scores.overallScore ? (
                            <span className="text-gray-600">Same score as original</span>
                          ) : (
                            <span className="text-red-600">
                              {suggestion.score - analysis.scores.overallScore} points vs original
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-purple-100 rounded-lg">
                  <p className="text-sm text-purple-700">
                    <strong>💡 Tip:</strong> Click "Use This" to replace your current headline and see how it performs!
                  </p>
                </div>
              </div>
            )}

            {/* Suggestions */}
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <h3 className="font-medium text-blue-800 mb-3">Optimization Suggestions</h3>
              <div className="space-y-2">
                {analysis.suggestions.map((suggestion, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-sm text-blue-700">{suggestion}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-blue-200">
                <p className="text-sm text-blue-600">
                  <strong>Improvement Potential:</strong> {analysis.improvementPotential}
                </p>
              </div>
            </div>
          </>
        )}

        {/* Tips Section (when no headline) */}
        {!headline.trim() && !analysis && (
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-lg font-medium text-blue-800 mb-3">AI Headline Writing Tips</h3>
            <ul className="list-disc pl-5 text-blue-700 space-y-2">
              <li>Use numbers when possible (e.g., "7 Ways to..." instead of "Ways to...")</li>
              <li>Include emotional and power words to increase engagement</li>
              <li>Keep headlines between 6-10 words for optimal performance</li>
              <li>Aim for 30-65 characters to avoid truncation in search results</li>
              <li>Use specific and clear language that promises value</li>
              <li>Test multiple variations to find the most effective headline</li>
              <li>Consider your target audience and their pain points</li>
              <li>Create curiosity gaps that make readers want to click</li>
            </ul>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}