"use client";

import { useState } from "react";
import { BookOpen, InfoIcon } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

export default function ReadabilityChecker() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<ReadabilityResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  interface ReadabilityResults {
    statistics: {
      wordCount: number;
      sentenceCount: number;
      syllableCount: number;
      complexWordCount: number;
      avgWordsPerSentence: number;
    };
    scores: {
      fleschReadingEase: number;
      fleschKincaidGrade: number;
      gunningFogIndex: number;
    };
    readabilityLevel: string;
    suggestions: string[];
  }

  interface ApiResponse {
    success: boolean;
    data: ReadabilityResults;
  }

  const analyzeText = async () => {
    if (!text.trim()) {
      setError("Please enter some text to analyze");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/readability-checker', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ApiResponse = await response.json();
      setResults(data.data);
    } catch (error) {
      console.error('Error analyzing text:', error);
      setError('Failed to analyze text. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number): string => {
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-green-500";
    if (score >= 70) return "text-yellow-500";
    if (score >= 60) return "text-orange-500";
    return "text-red-500";
  };

  const getGradeColor = (grade: number): string => {
    if (grade <= 6) return "text-green-600";
    if (grade <= 9) return "text-green-500";
    if (grade <= 12) return "text-yellow-500";
    if (grade <= 16) return "text-orange-500";
    return "text-red-500";
  };

  return (
    <ToolLayout
      title="Readability Checker"
      description="Analyze content for readability scores and get improvement suggestions"
      icon={BookOpen}
      gradient="from-blue-500 to-indigo-500"
    >
      <div className="space-y-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Text Analysis</h2>
          <textarea 
            placeholder="Enter or paste your text here..." 
            className="w-full min-h-[200px] p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button 
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={analyzeText}
            disabled={!text.trim() || isLoading}
          >
            {isLoading ? "Analyzing..." : "Analyze Text"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-800">{error}</div>
          </div>
        )}

        {results && (
          <>
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium mb-4">Readability Scores</h2>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Flesch Reading Ease</div>
                  <div className={`text-2xl font-bold ${getScoreColor(results.scores.fleschReadingEase)}`}>
                    {results.scores.fleschReadingEase}
                  </div>
                  <div className="text-sm mt-1">{results.readabilityLevel}</div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Flesch-Kincaid Grade</div>
                  <div className={`text-2xl font-bold ${getGradeColor(results.scores.fleschKincaidGrade)}`}>
                    {results.scores.fleschKincaidGrade}
                  </div>
                  <div className="text-sm mt-1">Grade Level</div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Gunning Fog Index</div>
                  <div className={`text-2xl font-bold ${getGradeColor(results.scores.gunningFogIndex)}`}>
                    {results.scores.gunningFogIndex}
                  </div>
                  <div className="text-sm mt-1">Years of Education</div>
                </div>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium mb-4">Text Statistics</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Words</div>
                  <div className="text-2xl font-bold">{results.statistics.wordCount}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Sentences</div>
                  <div className="text-2xl font-bold">{results.statistics.sentenceCount}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Syllables</div>
                  <div className="text-2xl font-bold">{results.statistics.syllableCount}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Complex Words (3+ syllables)</div>
                  <div className="text-2xl font-bold">{results.statistics.complexWordCount}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Average Words per Sentence</div>
                  <div className="text-2xl font-bold">{results.statistics.avgWordsPerSentence}</div>
                </div>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium mb-4">Improvement Suggestions</h2>
              <ul className="list-disc pl-5 space-y-2">
                {results.suggestions.map((suggestion, index) => (
                  <li key={index} className="text-gray-700">{suggestion}</li>
                ))}
              </ul>
            </div>
          </>
        )}

        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Readability Tips</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Aim for a Flesch Reading Ease score above 60 for general audiences</li>
            <li>Use shorter sentences (15-20 words on average)</li>
            <li>Choose simpler words when possible</li>
            <li>Break up long paragraphs</li>
            <li>Use active voice instead of passive voice</li>
            <li>Include headings and subheadings to organize content</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}