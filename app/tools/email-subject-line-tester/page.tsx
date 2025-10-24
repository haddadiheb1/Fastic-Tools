"use client";

import { useState } from "react";
import { Mail, AlertCircle, CheckCircle, Copy } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

export default function EmailSubjectLineTester() {
  const [subjectLine, setSubjectLine] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  type Analysis = {
    score: number;
    length: {
      characters: number;
      words: number;
      isOptimal: boolean;
      message: string;
    };
    spam: {
      score: number;
      triggers: string[];
      isClean: boolean;
    };
    sentiment: {
      type: "positive" | "neutral" | "negative";
      score: number;
    };
    urgency: {
      present: boolean;
      words: string[];
    };
    personalization: {
      present: boolean;
      suggestion: string;
    };
    emoji: {
      present: boolean;
      suggestion: string;
    };
    improvements: string[];
  };

  // Lists for analysis
  const spamTriggerWords = [
    "free", "guarantee", "no cost", "winner", "won", "congratulations", 
    "urgent", "act now", "limited time", "offer", "cash", "money", "save",
    "discount", "special", "exclusive", "incredible", "amazing", "once in a lifetime",
    "risk-free", "no obligation", "100%", "best price", "cheap", "bargain", "deal",
    "no risk", "no catch", "no strings attached", "no purchase necessary",
    "satisfaction guaranteed", "no questions asked", "no hidden costs"
  ];

  const urgencyWords = [
    "urgent", "limited time", "deadline", "now", "today", "tonight", "hurry",
    "quick", "fast", "instant", "immediately", "expires", "last chance", "final",
    "ending soon", "don't miss", "act now", "time sensitive", "running out"
  ];

  const positiveWords = [
    "amazing", "awesome", "beautiful", "best", "better", "boost", "brilliant",
    "celebrate", "delight", "easy", "effective", "efficient", "enjoy", "excellent",
    "exceptional", "exciting", "exclusive", "extraordinary", "fantastic", "free",
    "fun", "gain", "great", "happy", "helpful", "improve", "incredible", "innovative",
    "inspiring", "love", "perfect", "powerful", "premium", "remarkable", "simple",
    "special", "stunning", "successful", "superb", "terrific", "ultimate", "unique",
    "valuable", "wonderful"
  ];

  const negativeWords = [
    "afraid", "bad", "danger", "difficult", "disappointed", "disaster", "fail",
    "fear", "hate", "horrible", "issue", "kill", "lose", "mistake", "negative",
    "never", "no", "not", "problem", "regret", "risk", "sad", "scared", "sorry",
    "stop", "terrible", "trouble", "unfortunate", "unhappy", "urgent", "warning",
    "worry", "worst"
  ];

  const analyzeSubjectLine = () => {
    if (!subjectLine.trim()) return;

    const words = subjectLine.toLowerCase().split(/\s+/);
    const characters = subjectLine.length;

    // Length analysis
    const lengthAnalysis = {
      characters,
      words: words.length,
      isOptimal: characters >= 30 && characters <= 60,
      message: characters < 30 
        ? "Subject line is too short. Aim for 30-60 characters." 
        : characters > 60 
          ? "Subject line is too long. Aim for 30-60 characters." 
          : "Subject line length is optimal."
    };

    // Spam analysis
    const spamTriggers = words.filter(word => 
      spamTriggerWords.some(trigger => 
        word.includes(trigger.toLowerCase())
      )
    );
    
    const spamScore = Math.min(10, spamTriggers.length * 2);
    
    const spamAnalysis = {
      score: spamScore,
      triggers: spamTriggers,
      isClean: spamScore < 3
    };

    // Sentiment analysis
    const positiveCount = words.filter(word => 
      positiveWords.some(positive => word.includes(positive.toLowerCase()))
    ).length;
    
    const negativeCount = words.filter(word => 
      negativeWords.some(negative => word.includes(negative.toLowerCase()))
    ).length;
    
    const sentimentScore = ((positiveCount - negativeCount) / words.length) * 10;
    
    const sentimentAnalysis = {
      type: sentimentScore > 1 ? "positive" as const : sentimentScore < -1 ? "negative" as const : "neutral" as const,
      score: sentimentScore
    };

    // Urgency analysis
    const urgencyWordsFound = words.filter(word => 
      urgencyWords.some(urgency => word.includes(urgency.toLowerCase()))
    );
    
    const urgencyAnalysis = {
      present: urgencyWordsFound.length > 0,
      words: urgencyWordsFound
    };

    // Personalization analysis
    const hasPersonalization = subjectLine.includes("[name]") || 
                              subjectLine.includes("[company]") ||
                              subjectLine.includes("you") ||
                              subjectLine.includes("your");
    
    const personalizationAnalysis = {
      present: hasPersonalization,
      suggestion: hasPersonalization ? "" : "Consider adding personalization like 'you', 'your', or '[name]'."
    };

    // Emoji analysis
    const hasEmoji = /[\p{Emoji}]/u.test(subjectLine);
    
    const emojiAnalysis = {
      present: hasEmoji,
      suggestion: hasEmoji ? "" : "Consider adding an emoji to increase open rates."
    };

    // Improvement suggestions
    const improvements: string[] = [];
    
    if (!lengthAnalysis.isOptimal) {
      improvements.push(lengthAnalysis.message);
    }
    
    if (!spamAnalysis.isClean) {
      improvements.push("Reduce spam trigger words to improve deliverability.");
    }
    
    if (sentimentAnalysis.type === "negative") {
      improvements.push("Consider using more positive language in your subject line.");
    } else if (sentimentAnalysis.type === "neutral") {
      improvements.push("Add more emotional words to create stronger engagement.");
    }
    
    if (!urgencyAnalysis.present) {
      improvements.push("Add urgency to encourage immediate opens.");
    }
    
    if (!personalizationAnalysis.present) {
      improvements.push(personalizationAnalysis.suggestion);
    }
    
    if (!emojiAnalysis.present) {
      improvements.push(emojiAnalysis.suggestion);
    }
    
    if (words.length < 3) {
      improvements.push("Subject line is too brief. Add more descriptive words.");
    }
    
    if (subjectLine === subjectLine.toUpperCase()) {
      improvements.push("Avoid using ALL CAPS as it may trigger spam filters.");
    }
    
    if (subjectLine.includes("!") && subjectLine.split("!").length > 2) {
      improvements.push("Limit the use of exclamation marks to avoid spam filters.");
    }

    // Calculate overall score
    const lengthScore = lengthAnalysis.isOptimal ? 10 : 5;
    const spamCleanScore = spamAnalysis.isClean ? 10 : 5 - spamAnalysis.score / 2;
    const sentimentBonus = sentimentAnalysis.type === "positive" ? 10 : sentimentAnalysis.type === "neutral" ? 7 : 4;
    const urgencyBonus = urgencyAnalysis.present ? 10 : 5;
    const personalizationBonus = personalizationAnalysis.present ? 10 : 5;
    const emojiBonus = emojiAnalysis.present ? 10 : 7;
    
    const totalScore = Math.round(
      (lengthScore + spamCleanScore + sentimentBonus + urgencyBonus + personalizationBonus + emojiBonus) / 6
    );

    setAnalysis({
      score: totalScore,
      length: lengthAnalysis,
      spam: spamAnalysis,
      sentiment: sentimentAnalysis,
      urgency: urgencyAnalysis,
      personalization: personalizationAnalysis,
      emoji: emojiAnalysis,
      improvements
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-green-500";
    if (score >= 6) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <ToolLayout
      title="Email Subject Line Tester"
      description="Test effectiveness of email subject lines"
      icon={Mail}
      gradient="from-blue-500 to-violet-500"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Test Your Email Subject Line</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enter your email subject line
              </label>
              <input
                type="text"
                value={subjectLine}
                onChange={(e) => setSubjectLine(e.target.value)}
                placeholder="e.g., Limited time offer: 25% off your next purchase"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-sm text-gray-500">
                {subjectLine.length} characters | {subjectLine.split(/\s+/).filter(Boolean).length} words
              </p>
            </div>
            
            <div>
              <button
                onClick={analyzeSubjectLine}
                disabled={!subjectLine.trim()}
                className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
              >
                Analyze Subject Line
              </button>
            </div>
          </div>
        </div>
        
        {analysis && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Analysis Results</h2>
              <div className="flex items-center">
                <span className="text-sm text-gray-500 mr-2">Overall Score:</span>
                <span className={`text-2xl font-bold ${getScoreColor(analysis.score)}`}>
                  {analysis.score}/10
                </span>
              </div>
            </div>
            
            <div className="space-y-6">
              {/* Length Analysis */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium mb-2">Length</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">
                      {analysis.length.characters} characters | {analysis.length.words} words
                    </p>
                    <p className="text-sm mt-1">
                      {analysis.length.isOptimal ? (
                        <span className="text-green-500 flex items-center">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Optimal length (30-60 characters)
                        </span>
                      ) : (
                        <span className="text-yellow-500 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {analysis.length.message}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Spam Analysis */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium mb-2">Spam Check</h3>
                <div>
                  {analysis.spam.isClean ? (
                    <p className="text-sm text-green-500 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Low spam risk
                    </p>
                  ) : (
                    <p className="text-sm text-yellow-500 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      Potential spam triggers detected
                    </p>
                  )}
                  
                  {analysis.spam.triggers.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600">Potential triggers:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysis.spam.triggers.map((trigger, index) => (
                          <span 
                            key={index}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800"
                          >
                            {trigger}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Sentiment Analysis */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium mb-2">Sentiment</h3>
                <div>
                  <p className="text-sm">
                    {analysis.sentiment.type === "positive" ? (
                      <span className="text-green-500 flex items-center">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Positive tone (good for engagement)
                      </span>
                    ) : analysis.sentiment.type === "neutral" ? (
                      <span className="text-yellow-500 flex items-center">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        Neutral tone (consider adding emotional words)
                      </span>
                    ) : (
                      <span className="text-red-500 flex items-center">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        Negative tone (may reduce open rates)
                      </span>
                    )}
                  </p>
                </div>
              </div>
              
              {/* Urgency Analysis */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium mb-2">Urgency</h3>
                <div>
                  {analysis.urgency.present ? (
                    <p className="text-sm text-green-500 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Contains urgency (encourages immediate action)
                    </p>
                  ) : (
                    <p className="text-sm text-yellow-500 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      No urgency detected (may not prompt immediate opens)
                    </p>
                  )}
                  
                  {analysis.urgency.words.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600">Urgency words used:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysis.urgency.words.map((word, index) => (
                          <span 
                            key={index}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800"
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Personalization Analysis */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium mb-2">Personalization</h3>
                <div>
                  {analysis.personalization.present ? (
                    <p className="text-sm text-green-500 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Contains personalization (increases relevance)
                    </p>
                  ) : (
                    <p className="text-sm text-yellow-500 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      No personalization detected
                    </p>
                  )}
                </div>
              </div>
              
              {/* Emoji Analysis */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium mb-2">Emoji Usage</h3>
                <div>
                  {analysis.emoji.present ? (
                    <p className="text-sm text-green-500 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Contains emoji (can increase open rates)
                    </p>
                  ) : (
                    <p className="text-sm text-yellow-500 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      No emoji detected
                    </p>
                  )}
                </div>
              </div>
              
              {/* Improvement Suggestions */}
              {analysis.improvements.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-2">Suggestions for Improvement</h3>
                  <ul className="space-y-2">
                    {analysis.improvements.map((improvement, index) => (
                      <li key={index} className="flex items-start">
                        <div className="mr-2 text-blue-500">•</div>
                        <p className="text-sm text-gray-700">{improvement}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div className="pt-2">
                <button
                  onClick={() => copyToClipboard(subjectLine)}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy Subject Line
                </button>
              </div>
            </div>
          </div>
        )}
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Email Subject Line Best Practices</h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start">
              <div className="mr-2 text-blue-500">•</div>
              <p>Keep subject lines between 30-60 characters for optimal display on most devices</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-blue-500">•</div>
              <p>Avoid spam trigger words like "free," "guarantee," or excessive punctuation</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-blue-500">•</div>
              <p>Create a sense of urgency to encourage immediate opens</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-blue-500">•</div>
              <p>Use personalization when possible (recipient's name, company, or "you/your")</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-blue-500">•</div>
              <p>Include an emoji to increase visibility in crowded inboxes (but limit to 1-2)</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-blue-500">•</div>
              <p>Ask questions to engage curiosity and encourage opens</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-blue-500">•</div>
              <p>Use numbers when relevant (e.g., "5 Ways to..." or "Increase Sales by 30%")</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-blue-500">•</div>
              <p>A/B test different subject lines with small segments before sending to your full list</p>
            </li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}