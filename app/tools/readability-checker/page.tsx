"use client";

import { useState } from "react";
import { BookOpen, InfoIcon } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

export default function ReadabilityChecker() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<ReadabilityResults | null>(null);

  interface ReadabilityResults {
    fleschReadingEase: number;
    fleschKincaidGrade: number;
    gunningFog: number;
    wordCount: number;
    sentenceCount: number;
    syllableCount: number;
    complexWordCount: number;
    averageWordsPerSentence: number;
    averageSyllablesPerWord: number;
  }

  const calculateReadability = () => {
    if (!text.trim()) return;

    // Count words
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    const wordCount = words.length;

    // Count sentences
    const sentences = text.trim().split(/[.!?]+/).filter(sentence => sentence.trim().length > 0);
    const sentenceCount = sentences.length || 1; // Avoid division by zero

    // Count syllables and complex words
    let syllableCount = 0;
    let complexWordCount = 0;

    words.forEach(word => {
      const syllables = countSyllables(word);
      syllableCount += syllables;
      if (syllables >= 3) {
        complexWordCount++;
      }
    });

    // Calculate averages
    const averageWordsPerSentence = wordCount / sentenceCount;
    const averageSyllablesPerWord = syllableCount / wordCount;

    // Calculate readability scores
    const fleschReadingEase = 206.835 - (1.015 * averageWordsPerSentence) - (84.6 * averageSyllablesPerWord);
    const fleschKincaidGrade = (0.39 * averageWordsPerSentence) + (11.8 * averageSyllablesPerWord) - 15.59;
    const gunningFog = 0.4 * (averageWordsPerSentence + (100 * complexWordCount / wordCount));

    setResults({
      fleschReadingEase: parseFloat(fleschReadingEase.toFixed(1)),
      fleschKincaidGrade: parseFloat(fleschKincaidGrade.toFixed(1)),
      gunningFog: parseFloat(gunningFog.toFixed(1)),
      wordCount,
      sentenceCount,
      syllableCount,
      complexWordCount,
      averageWordsPerSentence: parseFloat(averageWordsPerSentence.toFixed(1)),
      averageSyllablesPerWord: parseFloat(averageSyllablesPerWord.toFixed(2))
    });
  };

  const countSyllables = (word: string): number => {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length <= 3) return 1;
    
    // Remove ending 'e', 'es', 'ed'
    word = word.replace(/e$/, '').replace(/es$/, '').replace(/ed$/, '');
    
    // Count vowel groups
    const vowelGroups = word.match(/[aeiouy]+/g);
    return vowelGroups ? vowelGroups.length : 1;
  };

  const getReadabilityLevel = (score: number): string => {
    if (score >= 90) return "Very Easy";
    if (score >= 80) return "Easy";
    if (score >= 70) return "Fairly Easy";
    if (score >= 60) return "Standard";
    if (score >= 50) return "Fairly Difficult";
    if (score >= 30) return "Difficult";
    return "Very Difficult";
  };

  const getReadabilityColor = (score: number): string => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-blue-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getReadabilitySuggestions = (): string[] => {
    const suggestions = [];
    
    if (results) {
      if (results.fleschReadingEase < 60) {
        suggestions.push("Use shorter sentences and simpler words to improve readability.");
      }
      
      if (results.averageWordsPerSentence > 20) {
        suggestions.push("Your sentences are quite long. Try breaking them into shorter ones.");
      }
      
      if (results.averageSyllablesPerWord > 1.5) {
        suggestions.push("Consider using simpler words with fewer syllables.");
      }
      
      if (results.complexWordCount / results.wordCount > 0.2) {
        suggestions.push("Reduce the number of complex words (words with 3+ syllables).");
      }
    }
    
    return suggestions.length > 0 ? suggestions : ["Your text has good readability. Keep up the good work!"];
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
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            onClick={calculateReadability}
            disabled={!text.trim()}
          >
            Analyze Text
          </button>
        </div>

        {results && (
          <>
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium mb-4">Readability Scores</h2>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Flesch Reading Ease</div>
                  <div className={`text-2xl font-bold ${getReadabilityColor(results.fleschReadingEase)}`}>
                    {results.fleschReadingEase}
                  </div>
                  <div className="text-sm mt-1">{getReadabilityLevel(results.fleschReadingEase)}</div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Flesch-Kincaid Grade</div>
                  <div className="text-2xl font-bold">
                    {results.fleschKincaidGrade}
                  </div>
                  <div className="text-sm mt-1">Grade Level</div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Gunning Fog Index</div>
                  <div className="text-2xl font-bold">
                    {results.gunningFog}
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
                  <div className="text-2xl font-bold">{results.wordCount}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Sentences</div>
                  <div className="text-2xl font-bold">{results.sentenceCount}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Syllables</div>
                  <div className="text-2xl font-bold">{results.syllableCount}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Complex Words (3+ syllables)</div>
                  <div className="text-2xl font-bold">{results.complexWordCount}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Average Words per Sentence</div>
                  <div className="text-2xl font-bold">{results.averageWordsPerSentence}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Average Syllables per Word</div>
                  <div className="text-2xl font-bold">{results.averageSyllablesPerWord}</div>
                </div>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium mb-4">Improvement Suggestions</h2>
              <ul className="list-disc pl-5 space-y-2">
                {getReadabilitySuggestions().map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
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