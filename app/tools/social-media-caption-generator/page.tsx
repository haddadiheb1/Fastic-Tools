"use client";

import { MessageSquare, Clipboard, Hash, Sparkles, Info, Zap, Wand2 } from "lucide-react";
import { useState } from "react";
import ToolLayout from "@/app/components/ToolLayout";

type SocialPlatform = "instagram" | "twitter" | "facebook" | "linkedin";

interface PlatformConfig {
  name: string;
  characterLimit: number;
  hashtagLimit: number;
  icon: React.ReactNode;
}

interface ApiResponse {
  success: boolean;
  data: {
    caption: string;
    platform: string;
    style: string;
    characterCount: number;
    characterLimit: number;
    hashtags: string[];
    aiGenerated?: boolean;
    metadata?: {
      originalLength?: number;
      truncated?: boolean;
      aiHashtagCount?: number;
      totalHashtagCount?: number;
      fallbackUsed?: boolean;
      reason?: string;
    };
  };
}

export default function SocialMediaCaptionGenerator() {
  const [topic, setTopic] = useState<string>("");
  const [tone, setTone] = useState<string>("professional");
  const [includeHashtags, setIncludeHashtags] = useState<boolean>(true);
  const [customHashtags, setCustomHashtags] = useState<string>("");
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>("instagram");
  const [generatedCaption, setGeneratedCaption] = useState<string>("");
  const [generatedHashtags, setGeneratedHashtags] = useState<string[]>([]);
  const [responseMetadata, setResponseMetadata] = useState<any>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Platform configurations
  const platforms: Record<SocialPlatform, PlatformConfig> = {
    instagram: {
      name: "Instagram",
      characterLimit: 2200,
      hashtagLimit: 30,
      icon: <MessageSquare className="h-5 w-5" />
    },
    twitter: {
      name: "Twitter/X",
      characterLimit: 280,
      hashtagLimit: 5,
      icon: <MessageSquare className="h-5 w-5" />
    },
    facebook: {
      name: "Facebook",
      characterLimit: 63206,
      hashtagLimit: 5,
      icon: <MessageSquare className="h-5 w-5" />
    },
    linkedin: {
      name: "LinkedIn",
      characterLimit: 3000,
      hashtagLimit: 3,
      icon: <MessageSquare className="h-5 w-5" />
    }
  };

  // Tone options
  const toneOptions = [
    { value: "professional", label: "Professional" },
    { value: "casual", label: "Casual" },
    { value: "promotional", label: "Promotional" },
    { value: "informative", label: "Informative" }
  ];

  // Generate caption using AI-powered API
  const generateCaption = async () => {
    if (!topic.trim()) return;
    
    setLoading(true);
    setError("");
    setGeneratedCaption("");
    setGeneratedHashtags([]);
    setResponseMetadata(null);
    
    try {
      const hashtags = customHashtags.trim() 
        ? customHashtags.split(/\s+/).map(tag => tag.replace(/^#/, ''))
        : undefined;

      const response = await fetch('/api/social-media-caption-generator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: topic,
          platform: selectedPlatform,
          style: tone,
          hashtags: includeHashtags ? hashtags : undefined,
          customPrompt: customPrompt.trim() || undefined
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to generate caption');
      }

      const data: ApiResponse = await response.json();
      setGeneratedCaption(data.data.caption);
      setGeneratedHashtags(data.data.hashtags || []);
      setResponseMetadata(data.data.metadata);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while generating the caption');
    } finally {
      setLoading(false);
    }
  };

  // Copy to clipboard
  const copyToClipboard = () => {
    const fullCaption = includeHashtags && generatedHashtags.length > 0
      ? `${generatedCaption}\n\n${generatedHashtags.map(tag => `#${tag}`).join(' ')}`
      : generatedCaption;
    
    navigator.clipboard.writeText(fullCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="AI Social Media Caption Generator"
      description="Create engaging captions for your social media posts using AI"
      icon={MessageSquare}
      gradient="from-pink-500 to-purple-500"
    >
      <div className="space-y-6">
        {/* Platform Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Platform
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(Object.keys(platforms) as SocialPlatform[]).map((platform) => (
              <button
                key={platform}
                onClick={() => setSelectedPlatform(platform)}
                className={`px-4 py-2 rounded-md text-sm font-medium flex items-center justify-center transition-colors ${
                  selectedPlatform === platform
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                }`}
              >
                {platforms[platform].icon}
                <span className="ml-2">{platforms[platform].name}</span>
              </button>
            ))}
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Character limit: {platforms[selectedPlatform].characterLimit.toLocaleString()} characters | 
            Hashtag limit: {platforms[selectedPlatform].hashtagLimit} hashtags
          </p>
        </div>

        {/* Topic Input */}
        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">
            What's your post about? *
          </label>
          <textarea
            id="topic"
            rows={3}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="e.g., Launching our new AI-powered marketing tool that helps businesses create better content in half the time..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <p className="mt-1 text-xs text-gray-500">
            Provide detailed context for better AI-generated captions
          </p>
        </div>

        {/* Custom Prompt */}
        <div>
          <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-700 mb-1">
            Custom Instructions (optional)
          </label>
          <textarea
            id="custom-prompt"
            rows={2}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="e.g., Include a call-to-action, mention our upcoming webinar, use emojis sparingly..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
          />
          <p className="mt-1 text-xs text-gray-500">
            Give the AI specific instructions for your caption
          </p>
        </div>

        {/* Tone Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Tone
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {toneOptions.map((toneOption) => (
              <button
                key={toneOption.value}
                onClick={() => setTone(toneOption.value)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  tone === toneOption.value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                }`}
              >
                {toneOption.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hashtag Options */}
        <div>
          <div className="flex items-center mb-2">
            <input
              id="include-hashtags"
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              checked={includeHashtags}
              onChange={(e) => setIncludeHashtags(e.target.checked)}
            />
            <label htmlFor="include-hashtags" className="ml-2 block text-sm font-medium text-gray-700">
              Include AI-Generated Hashtags
            </label>
          </div>
          
          {includeHashtags && (
            <div>
              <label htmlFor="custom-hashtags" className="block text-sm font-medium text-gray-700 mb-1">
                Custom Hashtags (optional, space separated)
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  <Hash className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  id="custom-hashtags"
                  className="block w-full rounded-none rounded-r-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  placeholder="marketing digitalstrategy contentcreator"
                  value={customHashtags}
                  onChange={(e) => setCustomHashtags(e.target.value)}
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                AI will combine your custom hashtags with relevant suggestions (max {platforms[selectedPlatform].hashtagLimit} for {platforms[selectedPlatform].name})
              </p>
            </div>
          )}
        </div>

        {/* Enhanced Generate Button */}
        <div className="flex justify-center py-4">
          <button
            onClick={generateCaption}
            disabled={!topic.trim() || loading}
            className={`group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold rounded-2xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:transform-none disabled:hover:scale-100 ${
              loading
                ? "bg-gradient-to-r from-purple-400 to-pink-400 text-white cursor-not-allowed"
                : !topic.trim()
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-purple-600 via-pink-600 to-red-500 text-white shadow-lg hover:shadow-xl hover:from-purple-700 hover:via-pink-700 hover:to-red-600"
            }`}
          >
            {/* Animated background for loading state */}
            {loading && (
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-2xl animate-pulse"></div>
            )}
            
            {/* Button content */}
            <div className="relative flex items-center">
              {loading ? (
                <>
                  <div className="animate-spin mr-3">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <span className="animate-pulse">Generating with AI...</span>
                </>
              ) : (
                <>
                  <div className="mr-3 transition-transform group-hover:rotate-12">
                    <Wand2 className="h-6 w-6" />
                  </div>
                  <span>Generate AI Caption</span>
                  <div className="ml-3 transition-transform group-hover:translate-x-1">
                    <Zap className="h-5 w-5" />
                  </div>
                </>
              )}
            </div>

            {/* Shine effect */}
            {!loading && topic.trim() && (
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </div>
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex items-center">
              <Info className="h-5 w-5 text-red-400 mr-2" />
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        )}

        {/* Generated Caption */}
        {generatedCaption && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <h3 className="text-lg font-medium text-gray-900">Your AI-Generated Caption</h3>
                {responseMetadata?.aiGenerated && (
                  <Sparkles className="ml-2 h-4 w-4 text-purple-500" />
                )}
              </div>
              <button
                onClick={copyToClipboard}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <Clipboard className="mr-1 h-4 w-4" />
                {copied ? "Copied!" : "Copy All"}
              </button>
            </div>

            {/* Caption Text */}
            <div className="bg-gray-50 rounded-lg p-4 border">
              <p className="whitespace-pre-wrap text-gray-800 leading-relaxed">{generatedCaption}</p>
            </div>

            {/* Hashtags */}
            {includeHashtags && generatedHashtags.length > 0 && (
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h4 className="text-sm font-medium text-blue-800 mb-2">Generated Hashtags</h4>
                <div className="flex flex-wrap gap-2">
                  {generatedHashtags.map((hashtag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      #{hashtag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Simplified Statistics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-gray-500">Characters</div>
                <div className="font-semibold text-gray-900">
                  {generatedCaption.length.toLocaleString()} / {platforms[selectedPlatform].characterLimit.toLocaleString()}
                </div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-gray-500">Hashtags</div>
                <div className="font-semibold text-gray-900">
                  {generatedHashtags.length} / {platforms[selectedPlatform].hashtagLimit}
                </div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-gray-500">Platform</div>
                <div className="font-semibold text-gray-900">{platforms[selectedPlatform].name}</div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-gray-500">Generation</div>
                <div className="font-semibold text-gray-900">
                  {responseMetadata?.aiGenerated ? 'AI-Powered' : 'Template'}
                </div>
              </div>
            </div>

            {/* Metadata Info */}
            {responseMetadata && (
              <div className="bg-gray-50 rounded-lg p-3 border">
                <div className="text-xs text-gray-600">
                  {responseMetadata.fallbackUsed && (
                    <div className="flex items-center text-amber-600 mb-1">
                      <Info className="h-3 w-3 mr-1" />
                      Fallback generation used: {responseMetadata.reason}
                    </div>
                  )}
                  {responseMetadata.truncated && (
                    <div className="flex items-center text-blue-600 mb-1">
                      <Info className="h-3 w-3 mr-1" />
                      Caption was truncated to fit platform limits (original: {responseMetadata.originalLength} chars)
                    </div>
                  )}
                  {responseMetadata.aiHashtagCount !== undefined && (
                    <div>AI generated {responseMetadata.aiHashtagCount} hashtags, total: {responseMetadata.totalHashtagCount}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}