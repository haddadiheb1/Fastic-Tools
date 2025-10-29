"use client";

import { FileText } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState, useEffect } from "react";

interface WordCountStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeMinutes: number;
  syllables: number;
  readingLevel: {
    fleschReadingEase: number;
    fleschKincaidGrade: number;
    automatedReadabilityIndex: number;
  };
}

export default function WordCounter() {
  const [text, setText] = useState("");
  const [stats, setStats] = useState<WordCountStats | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeText = async (inputText: string = text) => {
    if (!inputText.trim()) {
      setStats(null);
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      console.log('Making API call with text:', inputText);
      const response = await fetch('/api/word-counter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: inputText }),
      });

      console.log('API response status:', response.status);
      
      if (!response.ok) {
        throw new Error('Failed to analyze text');
      }

      const data = await response.json();
      console.log('API response data:', data);
      setStats(data.data.counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setStats(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCountWords = () => {
    analyzeText(text);
  };

  return (
    <ToolLayout
      title="Word Counter"
      description="Count words, characters, and paragraphs in your text"
      icon={FileText}
      gradient="from-green-500 to-emerald-500"
    >
      <div className="space-y-6">
        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
            Enter or paste your text
          </label>
          <textarea
            id="content"
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="Type or paste your text here..."
          ></textarea>
          <div className="mt-3">
            <button
              onClick={handleCountWords}
              disabled={!text.trim() || isAnalyzing}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? 'Counting...' : 'Count Words'}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {isAnalyzing && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <p className="text-blue-800">Analyzing text...</p>
          </div>
        )}

        {stats && (
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Text Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-white p-3 rounded-md shadow-sm">
                <p className="text-sm text-gray-500">Characters</p>
                <p className="text-2xl font-bold text-blue-600">{stats.characters}</p>
              </div>
              <div className="bg-white p-3 rounded-md shadow-sm">
                <p className="text-sm text-gray-500">Characters (no spaces)</p>
                <p className="text-2xl font-bold text-blue-600">{stats.charactersNoSpaces}</p>
              </div>
              <div className="bg-white p-3 rounded-md shadow-sm">
                <p className="text-sm text-gray-500">Words</p>
                <p className="text-2xl font-bold text-blue-600">{stats.words}</p>
              </div>
              <div className="bg-white p-3 rounded-md shadow-sm">
                <p className="text-sm text-gray-500">Sentences</p>
                <p className="text-2xl font-bold text-blue-600">{stats.sentences}</p>
              </div>
              <div className="bg-white p-3 rounded-md shadow-sm">
                <p className="text-sm text-gray-500">Paragraphs</p>
                <p className="text-2xl font-bold text-blue-600">{stats.paragraphs}</p>
              </div>
              <div className="bg-white p-3 rounded-md shadow-sm">
                <p className="text-sm text-gray-500">Lines</p>
                <p className="text-2xl font-bold text-blue-600">{stats.lines}</p>
              </div>
              <div className="bg-white p-3 rounded-md shadow-sm">
                <p className="text-sm text-gray-500">Reading Time</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.readingTimeMinutes} {stats.readingTimeMinutes === 1 ? "minute" : "minutes"}
                </p>
              </div>
              <div className="bg-white p-3 rounded-md shadow-sm">
                <p className="text-sm text-gray-500">Syllables</p>
                <p className="text-2xl font-bold text-blue-600">{stats.syllables}</p>
              </div>
            </div>

            {/* Reading Level Analysis */}
            <div className="mt-6">
              <h4 className="text-md font-medium text-gray-900 mb-3">Reading Level Analysis</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-3 rounded-md shadow-sm">
                  <p className="text-sm text-gray-500">Flesch Reading Ease</p>
                  <p className="text-xl font-bold text-green-600">{stats.readingLevel.fleschReadingEase}</p>
                  <p className="text-xs text-gray-400">
                    {getReadingEaseLevel(stats.readingLevel.fleschReadingEase)}
                  </p>
                </div>
                <div className="bg-white p-3 rounded-md shadow-sm">
                  <p className="text-sm text-gray-500">Flesch-Kincaid Grade</p>
                  <p className="text-xl font-bold text-green-600">{stats.readingLevel.fleschKincaidGrade}</p>
                  <p className="text-xs text-gray-400">Grade level</p>
                </div>
                <div className="bg-white p-3 rounded-md shadow-sm">
                  <p className="text-sm text-gray-500">Automated Readability Index</p>
                  <p className="text-xl font-bold text-green-600">{stats.readingLevel.automatedReadabilityIndex}</p>
                  <p className="text-xs text-gray-400">Grade level</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Tips for Better Writing</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Aim for an average sentence length of 15-20 words for readability</li>
            <li>Use a mix of short and long paragraphs to maintain reader interest</li>
            <li>For blog posts, 300-500 words is good for short content, 1000-2000 for comprehensive articles</li>
            <li>Break up long content with subheadings, bullet points, and images</li>
            <li>Read your content aloud to check flow and identify awkward phrasing</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}

function getReadingEaseLevel(score: number): string {
  if (score >= 90) return "Very Easy";
  if (score >= 80) return "Easy";
  if (score >= 70) return "Fairly Easy";
  if (score >= 60) return "Standard";
  if (score >= 50) return "Fairly Difficult";
  if (score >= 30) return "Difficult";
  return "Very Difficult";
}