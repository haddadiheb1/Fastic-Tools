"use client";

import { useState, useEffect } from "react";
import { FileText, AlertCircle, CheckCircle, Info } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

export default function HeadlineAnalyzer() {
  const [headline, setHeadline] = useState("");
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string[]>([]);
  const [emotionalWords, setEmotionalWords] = useState(0);
  const [powerWords, setPowerWords] = useState(0);
  const [commonWords, setCommonWords] = useState(0);
  const [uncommonWords, setUncommonWords] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);

  // Lists of words for analysis
  const emotionalWordsList = [
    "amazing", "awesome", "beautiful", "brilliant", "celebrate", "delight", "easy", "effortless",
    "exciting", "extraordinary", "free", "fun", "happy", "incredible", "love", "perfect", "remarkable",
    "sensational", "stunning", "successful", "triumph", "ultimate", "wonderful", "worst", "best",
    "terrible", "horrific", "scary", "afraid", "fear", "hate", "angry", "sad", "joy", "pleasure"
  ];

  const powerWordsList = [
    "instantly", "secret", "proven", "guaranteed", "powerful", "ultimate", "essential", "exclusive",
    "limited", "unique", "breakthrough", "revolutionary", "innovative", "discover", "unlock", "revealed",
    "shocking", "surprising", "remarkable", "extraordinary", "incredible", "unbelievable", "absolute",
    "immediately", "urgent", "critical", "vital", "crucial", "important", "necessary"
  ];

  const commonWordsList = [
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "I", "it", "for", "not", "on", "with",
    "he", "as", "you", "do", "at", "this", "but", "his", "by", "from", "they", "we", "say", "her", "she"
  ];

  useEffect(() => {
    if (headline.trim() === "") {
      setScore(0);
      setFeedback([]);
      setEmotionalWords(0);
      setPowerWords(0);
      setCommonWords(0);
      setUncommonWords(0);
      setWordCount(0);
      setCharacterCount(0);
      return;
    }

    analyzeHeadline(headline);
  }, [headline]);

  const analyzeHeadline = (text: string) => {
    // Count words and characters
    const words = text.trim().split(/\s+/);
    const wordCount = words.length;
    const characterCount = text.length;
    
    setWordCount(wordCount);
    setCharacterCount(characterCount);

    // Count emotional words
    const emotionalCount = words.filter(word => 
      emotionalWordsList.includes(word.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ""))
    ).length;
    setEmotionalWords(emotionalCount);

    // Count power words
    const powerCount = words.filter(word => 
      powerWordsList.includes(word.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ""))
    ).length;
    setPowerWords(powerCount);

    // Count common words
    const commonCount = words.filter(word => 
      commonWordsList.includes(word.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ""))
    ).length;
    setCommonWords(commonCount);

    // Count uncommon words (all words minus common words)
    const uncommonCount = wordCount - commonCount;
    setUncommonWords(uncommonCount);

    // Calculate score (0-100)
    let calculatedScore = 0;
    
    // Word count factor (5-10 words is ideal for headlines)
    if (wordCount >= 5 && wordCount <= 10) {
      calculatedScore += 20;
    } else if (wordCount > 10 && wordCount <= 15) {
      calculatedScore += 15;
    } else if (wordCount > 15) {
      calculatedScore += 5;
    } else if (wordCount > 0) {
      calculatedScore += 10;
    }
    
    // Character count factor (25-55 characters is ideal)
    if (characterCount >= 25 && characterCount <= 55) {
      calculatedScore += 20;
    } else if (characterCount > 55 && characterCount <= 70) {
      calculatedScore += 15;
    } else if (characterCount > 70) {
      calculatedScore += 5;
    } else if (characterCount > 0) {
      calculatedScore += 10;
    }
    
    // Emotional words factor
    calculatedScore += Math.min(emotionalCount * 10, 20);
    
    // Power words factor
    calculatedScore += Math.min(powerCount * 10, 20);
    
    // Uncommon words factor (diversity of language)
    const uncommonRatio = uncommonCount / wordCount;
    calculatedScore += Math.min(Math.round(uncommonRatio * 20), 20);
    
    // Ensure score is between 0-100
    calculatedScore = Math.max(0, Math.min(100, calculatedScore));
    
    setScore(calculatedScore);
    
    // Generate feedback
    const newFeedback = [];
    
    if (wordCount < 5) {
      newFeedback.push("Your headline is too short. Aim for 5-10 words for optimal engagement.");
    } else if (wordCount > 10) {
      newFeedback.push("Your headline is a bit long. Consider shortening to 5-10 words for better impact.");
    } else {
      newFeedback.push("Great headline length! Headlines with 5-10 words perform best.");
    }
    
    if (characterCount < 25) {
      newFeedback.push("Add more detail to reach the ideal character count of 25-55 characters.");
    } else if (characterCount > 55) {
      newFeedback.push("Your headline might get cut off in search results. Try to keep it under 55 characters.");
    } else {
      newFeedback.push("Perfect character count! Headlines with 25-55 characters perform best in search results.");
    }
    
    if (emotionalCount === 0) {
      newFeedback.push("Add emotional words to increase engagement (e.g., amazing, incredible, essential).");
    } else if (emotionalCount >= 2) {
      newFeedback.push("Good use of emotional language! This helps create a connection with readers.");
    }
    
    if (powerCount === 0) {
      newFeedback.push("Include power words to strengthen your headline (e.g., proven, guaranteed, instantly).");
    } else if (powerCount >= 2) {
      newFeedback.push("Excellent use of power words! These create urgency and importance.");
    }
    
    if (uncommonRatio < 0.3) {
      newFeedback.push("Try using more unique or uncommon words to make your headline stand out.");
    } else {
      newFeedback.push("Good balance of common and uncommon words in your headline.");
    }
    
    setFeedback(newFeedback);
  };

  const getScoreColor = () => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreText = () => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Average";
    return "Needs Improvement";
  };

  return (
    <ToolLayout
      title="Headline Analyzer"
      description="Score headlines for engagement potential and get improvement suggestions"
      icon={FileText}
      gradient="from-purple-500 to-pink-500"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Enter Your Headline</h2>
          <div className="space-y-4">
            <div>
              <textarea
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Enter your headline here (e.g., '10 Proven Ways to Boost Your Website Traffic')"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              />
              <div className="mt-2 text-sm text-gray-500 flex justify-between">
                <span>{characterCount} characters</span>
                <span>{wordCount} words</span>
              </div>
            </div>
          </div>
        </div>

        {headline.trim() !== "" && (
          <>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Headline Score</h2>
                <div className="flex items-center">
                  <div className={`text-3xl font-bold ${getScoreColor()}`}>{score}</div>
                  <div className="text-gray-400 ml-1">/100</div>
                </div>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                <div 
                  className={`h-4 rounded-full ${
                    score >= 80 ? "bg-green-500" : score >= 60 ? "bg-yellow-500" : "bg-red-500"
                  }`}
                  style={{ width: `${score}%` }}
                ></div>
              </div>
              
              <p className={`text-center font-medium ${getScoreColor()}`}>
                {getScoreText()}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Analysis</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Word Count</div>
                  <div className="text-2xl font-semibold">{wordCount}</div>
                  <div className="text-xs text-gray-400">Ideal: 5-10 words</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Character Count</div>
                  <div className="text-2xl font-semibold">{characterCount}</div>
                  <div className="text-xs text-gray-400">Ideal: 25-55 characters</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Emotional Words</div>
                  <div className="text-2xl font-semibold">{emotionalWords}</div>
                  <div className="text-xs text-gray-400">Ideal: At least 1</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Power Words</div>
                  <div className="text-2xl font-semibold">{powerWords}</div>
                  <div className="text-xs text-gray-400">Ideal: At least 1</div>
                </div>
              </div>
              
              <h3 className="font-medium text-lg mb-3">Improvement Suggestions</h3>
              <div className="space-y-2">
                {feedback.map((item, index) => (
                  <div key={index} className="flex items-start">
                    {item.includes("Great") || item.includes("Perfect") || item.includes("Good") || item.includes("Excellent") ? (
                      <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Info className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                    )}
                    <p className="text-sm text-gray-700">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Headline Writing Tips</h2>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <div className="mr-2 text-purple-500">•</div>
                  <p>Use numbers when possible (e.g., "7 Ways to..." instead of "Ways to...")</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-purple-500">•</div>
                  <p>Include a promise or benefit to the reader</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-purple-500">•</div>
                  <p>Create a sense of urgency or curiosity</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-purple-500">•</div>
                  <p>Be specific rather than vague</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-purple-500">•</div>
                  <p>Use strong, active verbs</p>
                </li>
                <li className="flex items-start">
                  <div className="mr-2 text-purple-500">•</div>
                  <p>Address your audience directly with "you" and "your"</p>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
    </ToolLayout>
  );
}