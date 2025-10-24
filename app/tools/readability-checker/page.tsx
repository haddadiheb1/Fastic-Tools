"use client";

import { useState, useEffect } from "react";
import { BookOpen, AlertCircle, CheckCircle, Info } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

export default function ReadabilityChecker() {
  const [text, setText] = useState("");
  const [stats, setStats] = useState({
    characters: 0,
    words: 0,
    sentences: 0,
    paragraphs: 0,
    fleschScore: 0,
    gradeLevel: "",
    avgWordLength: 0,
    avgSentenceLength: 0,
    longSentences: 0,
    complexWords: 0,
  });
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    if (text.trim() === "") {
      resetStats();
      return;
    }

    analyzeText(text);
  }, [text]);

  const resetStats = () => {
    setStats({
      characters: 0,
      words: 0,
      sentences: 0,
      paragraphs: 0,
      fleschScore: 0,
      gradeLevel: "",
      avgWordLength: 0,
      avgSentenceLength: 0,
      longSentences: 0,
      complexWords: 0,
    });
    setSuggestions([]);
  };

  const analyzeText = (content: string) => {
    // Count basic stats
    const characters = content.length;
    const words = content.trim().split(/\s+/).filter(word => word.length > 0).length;
    
    // Count sentences (split by . ! ? and filter empty)
    const sentenceMatches = content.match(/[^.!?]+[.!?]+/g) || [];
    const sentences = sentenceMatches.length;
    
    // Count paragraphs (split by double newlines)
    const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim().length > 0).length || 1;
    
    // Calculate average word length
    const wordLengths = content.trim().split(/\s+/).filter(word => word.length > 0).map(word => word.length);
    const avgWordLength = wordLengths.length > 0 ? wordLengths.reduce((a, b) => a + b, 0) / wordLengths.length : 0;
    
    // Calculate average sentence length
    const sentenceLengths = sentenceMatches.map(sentence => {
      return sentence.trim().split(/\s+/).filter(word => word.length > 0).length;
    });
    const avgSentenceLength = sentenceLengths.length > 0 ? 
      sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length : 0;
    
    // Count long sentences (>20 words)
    const longSentences = sentenceLengths.filter(length => length > 20).length;
    
    // Count syllables and complex words
    let totalSyllables = 0;
    let complexWords = 0;
    
    const wordList = content.trim().toLowerCase().split(/\s+/).filter(word => word.length > 0);
    
    wordList.forEach(word => {
      // Remove punctuation
      const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
      const syllableCount = countSyllables(cleanWord);
      totalSyllables += syllableCount;
      
      // Complex words have 3+ syllables
      if (syllableCount >= 3) {
        complexWords++;
      }
    });
    
    // Calculate Flesch Reading Ease score
    // Formula: 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
    let fleschScore = 0;
    if (sentences > 0 && words > 0) {
      fleschScore = 206.835 - 1.015 * (words / sentences) - 84.6 * (totalSyllables / words);
      // Ensure score is within bounds
      fleschScore = Math.max(0, Math.min(100, fleschScore));
    }
    
    // Determine grade level based on Flesch score
    let gradeLevel = "";
    if (fleschScore >= 90) gradeLevel = "5th Grade (Very Easy)";
    else if (fleschScore >= 80) gradeLevel = "6th Grade (Easy)";
    else if (fleschScore >= 70) gradeLevel = "7th Grade (Fairly Easy)";
    else if (fleschScore >= 60) gradeLevel = "8th-9th Grade (Standard)";
    else if (fleschScore >= 50) gradeLevel = "10th-12th Grade (Fairly Difficult)";
    else if (fleschScore >= 30) gradeLevel = "College (Difficult)";
    else gradeLevel = "College Graduate (Very Difficult)";
    
    // Update stats
    setStats({
      characters,
      words,
      sentences,
      paragraphs,
      fleschScore,
      gradeLevel,
      avgWordLength,
      avgSentenceLength,
      longSentences,
      complexWords,
    });
    
    // Generate suggestions
    const newSuggestions = [];
    
    if (avgSentenceLength > 20) {
      newSuggestions.push("Your sentences are quite long on average. Consider breaking longer sentences into shorter ones for better readability.");
    }
    
    if (longSentences > 0) {
      newSuggestions.push(`You have ${longSentences} sentence${longSentences === 1 ? '' : 's'} with more than 20 words. Consider shortening these for better comprehension.`);
    }
    
    if (complexWords / words > 0.2) {
      newSuggestions.push("Your text contains many complex words (3+ syllables). Consider using simpler alternatives where possible.");
    }
    
    if (avgWordLength > 5.5) {
      newSuggestions.push("Your average word length is high. Using shorter, more common words can improve readability.");
    }
    
    if (paragraphs > 1 && words / paragraphs > 100) {
      newSuggestions.push("Your paragraphs are quite long. Consider breaking them into smaller chunks for better readability.");
    }
    
    if (fleschScore < 60) {
      newSuggestions.push("Your content may be difficult for the average reader. Consider simplifying your language for broader accessibility.");
    }
    
    if (fleschScore > 80) {
      newSuggestions.push("Your content is very easy to read, which is great for general audiences.");
    }
    
    setSuggestions(newSuggestions);
  };

  // Function to count syllables in a word
  const countSyllables = (word: string) => {
    word = word.toLowerCase().replace(/[^a-z]/g, "");
    
    // Special cases
    if (word.length <= 3) return 1;
    
    // Remove es, ed at the end
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
    word = word.replace(/^y/, "");
    
    // Count vowel groups
    const syllableCount = word.match(/[aeiouy]{1,2}/g);
    return syllableCount ? syllableCount.length : 1;
  };

  const getScoreColor = () => {
    if (stats.fleschScore >= 70) return "text-green-500";
    if (stats.fleschScore >= 50) return "text-yellow-500";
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
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Enter Your Text</h2>
          <div className="space-y-4">
            <div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your content here to analyze its readability..."
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                rows={8}
              />
              <div className="mt-2 text-sm text-gray-500 flex justify-between">
                <span>{stats.characters} characters</span>
                <span>{stats.words} words</span>
              </div>
            </div>
          </div>
        </div>

        {text.trim() !== "" && (
          <>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Readability Score</h2>
                <div className="flex items-center">
                  <div className={`text-3xl font-bold ${getScoreColor()}`}>
                    {Math.round(stats.fleschScore)}
                  </div>
                  <div className="text-gray-400 ml-1">/100</div>
                </div>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                <div 
                  className={`h-4 rounded-full ${
                    stats.fleschScore >= 70 ? "bg-green-500" : stats.fleschScore >= 50 ? "bg-yellow-500" : "bg-red-500"
                  }`}
                  style={{ width: `${stats.fleschScore}%` }}
                ></div>
              </div>
              
              <p className={`text-center font-medium ${getScoreColor()}`}>
                {stats.gradeLevel}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Text Analysis</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Words</div>
                  <div className="text-2xl font-semibold">{stats.words}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Sentences</div>
                  <div className="text-2xl font-semibold">{stats.sentences}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Paragraphs</div>
                  <div className="text-2xl font-semibold">{stats.paragraphs}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Avg. Words per Sentence</div>
                  <div className="text-2xl font-semibold">{stats.avgSentenceLength.toFixed(1)}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Avg. Characters per Word</div>
                  <div className="text-2xl font-semibold">{stats.avgWordLength.toFixed(1)}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Complex Words</div>
                  <div className="text-2xl font-semibold">{stats.complexWords}</div>
                  <div className="text-xs text-gray-400">3+ syllables</div>
                </div>
              </div>
              
              <h3 className="font-medium text-lg mb-3">Improvement Suggestions</h3>
              <div className="space-y-2">
                {suggestions.length > 0 ? (
                  suggestions.map((item, index) => (
                    <div key={index} className="flex items-start">
                      {item.includes("great") || item.includes("Good") ? (
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                      ) : (
                        <Info className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                      )}
                      <p className="text-sm text-gray-700">{item}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">Add more text to get personalized suggestions.</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Readability Tips</h2>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <div className="mr-2 text-blue-500">•</div>
                  <p>Aim for an average sentence length of 15-20 words</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-blue-500">•</div>
                  <p>Use shorter paragraphs (3-5 sentences) to improve scannability</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-blue-500">•</div>
                  <p>Replace complex words with simpler alternatives</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-blue-500">•</div>
                  <p>Use active voice instead of passive voice</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-blue-500">•</div>
                  <p>Include transition words to improve flow (however, therefore, additionally)</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-blue-500">•</div>
                  <p>Break up text with subheadings, bullet points, and numbered lists</p>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
    </ToolLayout>
  );
}