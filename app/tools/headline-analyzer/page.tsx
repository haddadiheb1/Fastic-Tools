"use client";

import { FileText } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState, useEffect } from "react";

export default function HeadlineAnalyzer() {
  const [headline, setHeadline] = useState("");
  const [analysis, setAnalysis] = useState({
    score: 0,
    wordCount: 0,
    characterCount: 0,
    emotionalWords: 0,
    powerWords: 0,
    commonWords: 0,
    sentiment: "neutral",
  });

  // Sample emotional words for demo purposes
  const emotionalWordsList = [
    "amazing", "awesome", "beautiful", "best", "breathtaking", "brilliant", "celebrate", 
    "delight", "easy", "essential", "extraordinary", "free", "incredible", "inspiring", 
    "love", "perfect", "remarkable", "stunning", "successful", "ultimate"
  ];

  // Sample power words for demo purposes
  const powerWordsList = [
    "instantly", "proven", "secret", "guaranteed", "powerful", "exclusive", "limited", 
    "discover", "unlock", "revealed", "breakthrough", "revolutionary", "innovative", 
    "essential", "critical", "crucial", "vital", "urgent", "now", "today"
  ];

  // Common words to avoid
  const commonWordsList = [
    "a", "an", "the", "and", "or", "but", "so", "because", "as", "than", 
    "then", "that", "this", "these", "those", "it", "they", "we", "you", "I"
  ];

  useEffect(() => {
    if (!headline.trim()) {
      setAnalysis({
        score: 0,
        wordCount: 0,
        characterCount: 0,
        emotionalWords: 0,
        powerWords: 0,
        commonWords: 0,
        sentiment: "neutral",
      });
      return;
    }

    const words = headline.toLowerCase().match(/\b(\w+)\b/g) || [];
    const wordCount = words.length;
    const characterCount = headline.length;
    
    const emotionalWords = words.filter(word => emotionalWordsList.includes(word)).length;
    const powerWords = words.filter(word => powerWordsList.includes(word)).length;
    const commonWords = words.filter(word => commonWordsList.includes(word)).length;
    
    // Calculate score based on various factors
    let score = 0;
    
    // Word count factor (6-10 words is optimal)
    if (wordCount >= 6 && wordCount <= 10) {
      score += 25;
    } else if (wordCount > 10 && wordCount <= 15) {
      score += 15;
    } else if (wordCount > 15) {
      score += 10;
    } else {
      score += 5;
    }
    
    // Character count factor (30-65 characters is optimal)
    if (characterCount >= 30 && characterCount <= 65) {
      score += 25;
    } else if (characterCount > 65 && characterCount <= 80) {
      score += 15;
    } else if (characterCount > 80) {
      score += 5;
    } else {
      score += 10;
    }
    
    // Emotional and power words factor
    score += emotionalWords * 10;
    score += powerWords * 10;
    
    // Common words penalty
    score -= commonWords * 5;
    
    // Cap the score at 100
    score = Math.min(100, Math.max(0, score));
    
    // Determine sentiment
    let sentiment = "neutral";
    if (score >= 80) {
      sentiment = "very positive";
    } else if (score >= 60) {
      sentiment = "positive";
    } else if (score >= 40) {
      sentiment = "neutral";
    } else if (score >= 20) {
      sentiment = "negative";
    } else {
      sentiment = "very negative";
    }
    
    setAnalysis({
      score,
      wordCount,
      characterCount,
      emotionalWords,
      powerWords,
      commonWords,
      sentiment,
    });
  }, [headline]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-lime-600";
    if (score >= 40) return "text-yellow-600";
    if (score >= 20) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <ToolLayout
      title="Headline Analyzer"
      description="Score headlines for engagement potential and get improvement suggestions"
      icon={FileText}
      gradient="from-purple-500 to-pink-500"
    >
      <div className="space-y-6">
        <div>
          <label htmlFor="headline" className="block text-sm font-medium text-gray-700 mb-1">
            Enter your headline
          </label>
          <input
            type="text"
            id="headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="e.g. 10 Proven Ways to Boost Your Website Traffic"
          />
        </div>

        {headline.trim() && (
          <>
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <div className="inline-block rounded-full w-32 h-32 border-8 border-gray-200 relative mb-4">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-3xl font-bold ${getScoreColor(analysis.score)}`}>
                    {analysis.score}
                  </span>
                </div>
              </div>
              <h3 className="text-xl font-medium text-gray-900">
                {analysis.score >= 80 && "Excellent!"}
                {analysis.score >= 60 && analysis.score < 80 && "Good"}
                {analysis.score >= 40 && analysis.score < 60 && "Average"}
                {analysis.score >= 20 && analysis.score < 40 && "Below Average"}
                {analysis.score < 20 && "Poor"}
              </h3>
              <p className="text-gray-600 mt-1">Your headline has a {analysis.sentiment} sentiment.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-md shadow-sm border border-gray-100">
                <h3 className="font-medium text-gray-900 mb-2">Word Analysis</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Word Count:</span>
                    <span className="font-medium">{analysis.wordCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Character Count:</span>
                    <span className="font-medium">{analysis.characterCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Emotional Words:</span>
                    <span className="font-medium">{analysis.emotionalWords}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Power Words:</span>
                    <span className="font-medium">{analysis.powerWords}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Common Words:</span>
                    <span className="font-medium">{analysis.commonWords}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-md shadow-sm border border-gray-100">
                <h3 className="font-medium text-gray-900 mb-2">Recommendations</h3>
                <ul className="space-y-1 text-sm">
                  {analysis.wordCount < 6 && (
                    <li className="text-orange-600">• Add more words (aim for 6-10 words)</li>
                  )}
                  {analysis.wordCount > 15 && (
                    <li className="text-orange-600">• Shorten your headline (aim for 6-10 words)</li>
                  )}
                  {analysis.characterCount < 30 && (
                    <li className="text-orange-600">• Add more characters (aim for 30-65 characters)</li>
                  )}
                  {analysis.characterCount > 80 && (
                    <li className="text-orange-600">• Shorten your headline (aim for 30-65 characters)</li>
                  )}
                  {analysis.emotionalWords === 0 && (
                    <li className="text-orange-600">• Add emotional words to increase engagement</li>
                  )}
                  {analysis.powerWords === 0 && (
                    <li className="text-orange-600">• Add power words to increase click-through rate</li>
                  )}
                  {analysis.commonWords > 3 && (
                    <li className="text-orange-600">• Reduce common words to make your headline more unique</li>
                  )}
                  {analysis.score >= 80 && (
                    <li className="text-green-600">• Great job! Your headline is well-optimized</li>
                  )}
                </ul>
              </div>
            </div>
          </>
        )}

        {!headline.trim() && (
          <div className="bg-blue-50 p-4 rounded-md">
            <h3 className="text-lg font-medium text-blue-800 mb-2">Headline Writing Tips</h3>
            <ul className="list-disc pl-5 text-blue-700 space-y-1">
              <li>Use numbers when possible (e.g., "7 Ways to..." instead of "Ways to...")</li>
              <li>Include emotional and power words to increase engagement</li>
              <li>Keep headlines between 6-10 words for optimal performance</li>
              <li>Aim for 30-65 characters to avoid truncation in search results</li>
              <li>Use specific and clear language that promises value</li>
              <li>Test multiple variations to find the most effective headline</li>
            </ul>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}