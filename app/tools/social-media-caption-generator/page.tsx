"use client";

import { MessageSquare, Clipboard, Hash } from "lucide-react";
import { useState } from "react";
import ToolLayout from "@/app/components/ToolLayout";

type SocialPlatform = "instagram" | "twitter" | "facebook" | "linkedin";

interface PlatformConfig {
  name: string;
  characterLimit: number;
  hashtagLimit: number;
  icon: React.ReactNode;
}

export default function SocialMediaCaptionGenerator() {
  const [topic, setTopic] = useState<string>("");
  const [tone, setTone] = useState<string>("professional");
  const [includeHashtags, setIncludeHashtags] = useState<boolean>(true);
  const [customHashtags, setCustomHashtags] = useState<string>("");
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>("instagram");
  const [generatedCaption, setGeneratedCaption] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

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
      characterLimit: 5000,
      hashtagLimit: 10,
      icon: <MessageSquare className="h-5 w-5" />
    },
    linkedin: {
      name: "LinkedIn",
      characterLimit: 3000,
      hashtagLimit: 10,
      icon: <MessageSquare className="h-5 w-5" />
    }
  };

  // Tone options
  const toneOptions = [
    { value: "professional", label: "Professional" },
    { value: "casual", label: "Casual" },
    { value: "humorous", label: "Humorous" },
    { value: "inspirational", label: "Inspirational" },
    { value: "promotional", label: "Promotional" }
  ];

  // Template captions based on platform and tone
  const captionTemplates: Record<SocialPlatform, Record<string, string[]>> = {
    instagram: {
      professional: [
        "Elevating our approach to {topic}. What strategies have worked for you? #professional #{topic}",
        "Sharing insights on {topic} that can transform your perspective. Swipe to learn more. #{topic}",
        "The key principles of {topic} that every professional should understand. What would you add to this list?"
      ],
      casual: [
        "Just thinking about {topic} today! Anyone else obsessed with this? 😊 #{topic}",
        "That moment when {topic} changes everything! Who can relate? ✨ #{topic}",
        "Exploring {topic} on this beautiful day. What's your experience? 👇 #{topic}"
      ],
      humorous: [
        "When they said {topic} would be easy... 🤣 Narrator: It was not. #{topic}",
        "Me trying to master {topic} for the 100th time. Send help (or coffee)! ☕ #{topic}",
        "Plot twist: {topic} is actually way more fun than it sounds! Who knew? 😂 #{topic}"
      ],
      inspirational: [
        "The journey through {topic} teaches us resilience and growth. What has your journey taught you? ✨ #{topic}",
        "Never underestimate the power of {topic} to transform your perspective. Embrace the journey! 🌟 #{topic}",
        "Your approach to {topic} today shapes your opportunities tomorrow. Keep pushing forward! 💫 #{topic}"
      ],
      promotional: [
        "Unlock the secrets of {topic} with our latest offering! Limited spots available. Link in bio! 🔥 #{topic}",
        "Transform your approach to {topic} with our proven methods. Special offer ends today! 💯 #{topic}",
        "The wait is over! Our {topic} solution is now available. Be among the first to experience it! 🚀 #{topic}"
      ]
    },
    twitter: {
      professional: [
        "{topic} continues to evolve in our industry. What trends are you watching? #{topic}",
        "3 key insights about {topic} that changed my professional approach: [Thread] #{topic}",
        "Just published my thoughts on {topic}. Would appreciate your professional feedback. #{topic}"
      ],
      casual: [
        "Anyone else thinking about {topic} today? Share your thoughts! #{topic}",
        "Hot take: {topic} isn't as complicated as people make it seem. Agree? #{topic}",
        "Currently exploring {topic} and loving the journey! What should I know? #{topic}"
      ],
      humorous: [
        "Me vs {topic}: a never-ending battle. Currently losing. Send reinforcements! 😂 #{topic}",
        "Pro tip: Don't try to learn {topic} while sleep deprived. Ask me how I know... 🙃 #{topic}",
        "Plot twist: {topic} is actually hilarious when you're doing it wrong! 🤣 #{topic}"
      ],
      inspirational: [
        "Your journey with {topic} doesn't have to be perfect to be worthwhile. Keep going! ✨ #{topic}",
        "The obstacles in {topic} aren't stopping points—they're learning opportunities. Embrace them! #{topic}",
        "One small step in {topic} today can lead to giant leaps tomorrow. What's your first step? #{topic}"
      ],
      promotional: [
        "Excited to announce our new approach to {topic}! Check out the link for exclusive access. #{topic}",
        "Transform your {topic} strategy with our latest tool—launching today! Early bird pricing ends soon. #{topic}",
        "We solved the biggest challenges in {topic}. See how: [link] #{topic}"
      ]
    },
    facebook: {
      professional: [
        "I'm excited to share my latest insights on {topic}. As professionals in this field, we often encounter challenges that require innovative solutions. I'd love to hear your thoughts and experiences on this matter.\n\n#Professional #{topic}",
        "Today I'm diving deep into {topic} and exploring how it impacts our industry. The landscape is constantly evolving, and staying informed is crucial for success. What aspects of {topic} do you find most valuable in your work?\n\n#{topic}",
        "Professional development in {topic} requires continuous learning and adaptation. I've compiled some key resources that have helped me grow in this area. Feel free to share your own recommendations in the comments!\n\n#ProfessionalDevelopment #{topic}"
      ],
      casual: [
        "Just thinking out loud about {topic} today! It's fascinating how much this affects our daily lives. Anyone else find themselves pondering this lately? Let's chat about it!\n\n#{topic}",
        "Weekend thoughts on {topic}... It's amazing how perspectives can change over time. What's your take on this? Drop your thoughts below!\n\n#{topic}",
        "Casually exploring {topic} on this lovely day and wanted to share some thoughts. Nothing too serious, just opening up a conversation. Who else is interested in this?\n\n#{topic}"
      ],
      humorous: [
        "That moment when you think you understand {topic} and then reality hits you like a ton of bricks! 🤣 Who else has been there? Share your {topic} fails below so I feel less alone!\n\n#{topic}",
        "My journey with {topic} has been like trying to assemble furniture without instructions—confusing, slightly painful, but somehow entertaining! Anyone else relate? 😂\n\n#{topic}",
        "They said {topic} would be easy. They lied. Here's my story of spectacular failures and occasional victories! Warning: contains mild sarcasm and excessive coffee consumption. ☕\n\n#{topic}"
      ],
      inspirational: [
        "The path through {topic} isn't always clear, but every step forward is progress worth celebrating. Remember that your journey is unique, and the challenges you overcome today build the strength you'll need tomorrow. ✨\n\n#Inspiration #{topic}",
        "I've learned that {topic} isn't just about reaching a destination—it's about growing through the process. The obstacles we face aren't roadblocks; they're opportunities for transformation. What has your journey taught you?\n\n#{topic}",
        "Never underestimate the power of persistence when it comes to {topic}. Your breakthrough might be just around the corner. Keep believing, keep working, keep moving forward. Your future self will thank you. 🌟\n\n#NeverGiveUp #{topic}"
      ],
      promotional: [
        "🎉 EXCITING ANNOUNCEMENT! 🎉\nWe've just launched our revolutionary approach to {topic} that's changing the game! For a limited time, get exclusive access at a special introductory price. Don't miss this opportunity to transform your experience with {topic}!\n\n#SpecialOffer #{topic}",
        "Are you struggling with {topic}? Our team has developed a comprehensive solution that addresses all your pain points! Join thousands of satisfied customers who have already transformed their approach to {topic}. Click the link to learn more!\n\n#{topic}",
        "The wait is OVER! After months of development, our {topic} product is now available! Be among the first to experience the difference. Early adopters receive bonus materials valued at $197—absolutely FREE! Limited spots available.\n\n#Launch #{topic}"
      ]
    },
    linkedin: {
      professional: [
        "I'm pleased to share my professional insights on {topic}, drawing from over a decade of experience in the industry. The landscape continues to evolve, presenting both challenges and opportunities for growth-minded professionals.\n\nI'd appreciate hearing your perspectives on how {topic} is shaping your professional journey.\n\n#ProfessionalDevelopment #{topic}",
        "Today I'm examining the intersection of innovation and tradition in {topic}. As industry leaders, we must balance proven methodologies with forward-thinking approaches.\n\nWhat strategies have you implemented to stay ahead of the curve while maintaining core competencies in {topic}?\n\n#Innovation #{topic}",
        "I recently participated in a thought leadership panel discussing the future of {topic}. The consensus among experts suggests a paradigm shift in how we approach these challenges.\n\nI'm curious: How is your organization adapting to these emerging trends in {topic}?\n\n#ThoughtLeadership #{topic}"
      ],
      casual: [
        "Reflecting on {topic} today and how it's evolved throughout my career journey. It's fascinating to see how approaches have changed over time.\n\nWhat aspects of {topic} do you find most interesting in your professional life?\n\n#{topic}",
        "Just finished an insightful book on {topic} that challenged some of my long-held assumptions. Always valuable to gain fresh perspectives!\n\nHave you encountered any resources recently that shifted your thinking on {topic}?\n\n#ProfessionalGrowth #{topic}",
        "Coffee thoughts on {topic} this morning... It's remarkable how this area continues to impact our professional landscape. Would love to hear what others in my network think about this!\n\n#{topic}"
      ],
      humorous: [
        "They say mastering {topic} is straightforward. They also say the same about quantum physics! 😄\n\nAfter numerous attempts and coffee-fueled late nights, I've gathered some practical insights that might save you from the same learning curve.\n\nWho else has battle scars from their {topic} journey?\n\n#{topic}",
        "My professional relationship with {topic} can best be described as \"complicated.\" We've had our ups and downs, moments of brilliant clarity followed by profound confusion.\n\nI can't be the only one with this experience! Who else has a love-hate relationship with {topic}?\n\n#{topic}",
        "Attempting to explain {topic} to non-industry colleagues is my favorite party trick. The looks of polite confusion are priceless! 😂\n\nAll jokes aside, bridging knowledge gaps in specialized fields is an important skill. How do you make complex topics accessible to broader audiences?\n\n#{topic}"
      ],
      inspirational: [
        "Throughout my career journey with {topic}, I've learned that persistence often matters more than perfection. Every setback has ultimately led to greater understanding and more innovative approaches.\n\nRemember: Your greatest professional growth often comes from your biggest challenges.\n\n#ProfessionalJourney #{topic}",
        "When I began working with {topic}, I faced significant obstacles that seemed insurmountable. Today, those same challenges have become the foundation of my expertise.\n\nTo those currently struggling: Your persistence today builds your expertise for tomorrow.\n\n#ProfessionalGrowth #{topic}",
        "The landscape of {topic} is constantly evolving, requiring continuous adaptation and learning. This isn't just a challenge—it's an opportunity to demonstrate resilience and vision.\n\nEmbracing change in your professional journey doesn't just help you survive—it helps you thrive.\n\n#CareerDevelopment #{topic}"
      ],
      promotional: [
        "I'm pleased to announce that our team has developed an innovative solution for {topic} challenges facing professionals today. After extensive research and collaboration with industry leaders, we've created a framework that delivers measurable results.\n\nLearn more about how we're transforming approaches to {topic} through the link in the comments.\n\n#Innovation #{topic}",
        "Based on feedback from our professional network, we've identified key pain points in {topic} that many organizations struggle to address effectively.\n\nIn response, we've developed a comprehensive program that provides practical strategies and implementation support.\n\nInterested in learning more? I'd be happy to connect.\n\n#{topic}",
        "Exciting news! After months of development, we're launching our professional workshop series on {topic}. Designed for industry professionals seeking to enhance their capabilities, this program combines theoretical knowledge with practical application.\n\nLimited spots available for our inaugural session. Details in comments.\n\n#ProfessionalDevelopment #{topic}"
      ]
    }
  };

  // Generate suggested hashtags based on topic
  const generateHashtags = (topic: string): string[] => {
    if (!topic) return [];
    
    // Split topic into words
    const words = topic.toLowerCase().split(/\s+/).filter(word => word.length > 0);
    
    // Generate hashtags from topic words
    const topicHashtags = words.map(word => word.replace(/[^\w]/g, ''));
    
    // Common hashtags by category
    const commonHashtags: Record<string, string[]> = {
      marketing: ["marketing", "digitalmarketing", "socialmedia", "branding", "contentcreator"],
      business: ["business", "entrepreneur", "success", "leadership", "innovation"],
      technology: ["tech", "innovation", "digital", "future", "software"],
      health: ["health", "wellness", "fitness", "mindfulness", "selfcare"],
      education: ["learning", "education", "knowledge", "growth", "skills"],
      general: ["trending", "inspiration", "motivation", "growth", "community"]
    };
    
    // Determine category based on topic words (simplified approach)
    let category = "general";
    const categoryKeywords: Record<string, string[]> = {
      marketing: ["marketing", "brand", "social", "content", "seo", "ads"],
      business: ["business", "entrepreneur", "startup", "company", "success"],
      technology: ["tech", "software", "app", "digital", "code", "data"],
      health: ["health", "fitness", "wellness", "diet", "exercise"],
      education: ["learn", "education", "course", "study", "teach"]
    };
    
    for (const [cat, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(keyword => words.some(word => word.includes(keyword)))) {
        category = cat;
        break;
      }
    }
    
    // Combine topic hashtags with common hashtags from the category
    const allHashtags = [...topicHashtags, ...commonHashtags[category]];
    
    // Remove duplicates and limit to platform's hashtag limit
    return [...new Set(allHashtags)].slice(0, platforms[selectedPlatform].hashtagLimit);
  };

  // Generate caption
  const generateCaption = () => {
    if (!topic.trim()) return;
    
    // Get random template for selected platform and tone
    const templates = captionTemplates[selectedPlatform][tone];
    const template = templates[Math.floor(Math.random() * templates.length)];
    
    // Replace topic placeholder
    let caption = template.replace(/{topic}/g, topic);
    
    // Add hashtags if enabled
    if (includeHashtags) {
      const hashtags = customHashtags.trim() 
        ? customHashtags.split(/\s+/).map(tag => tag.startsWith('#') ? tag : `#${tag}`)
        : generateHashtags(topic).map(tag => `#${tag}`);
      
      // Add hashtags based on platform conventions
      if (selectedPlatform === "instagram") {
        caption += "\n\n";
        caption += hashtags.join(" ");
      } else if (selectedPlatform === "twitter") {
        // Twitter hashtags are usually inline or at the end
        if (!caption.includes('#')) {
          caption += " " + hashtags.slice(0, 3).join(" ");
        }
      } else {
        caption += "\n\n";
        caption += hashtags.join(" ");
      }
    }
    
    // Ensure caption is within character limit
    const limit = platforms[selectedPlatform].characterLimit;
    if (caption.length > limit) {
      caption = caption.substring(0, limit - 3) + "...";
    }
    
    setGeneratedCaption(caption);
  };

  // Copy to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Social Media Caption Generator"
      description="Create engaging captions for your social media posts"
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
                className={`px-4 py-2 rounded-md text-sm font-medium flex items-center justify-center ${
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
            Character limit: {platforms[selectedPlatform].characterLimit} characters
          </p>
        </div>

        {/* Topic Input */}
        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">
            What's your post about?
          </label>
          <input
            type="text"
            id="topic"
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
            placeholder="e.g., digital marketing, new product launch, industry trends"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        {/* Tone Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Tone
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {toneOptions.map((toneOption) => (
              <button
                key={toneOption.value}
                onClick={() => setTone(toneOption.value)}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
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
              Include Hashtags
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
                Leave empty to auto-generate relevant hashtags (max {platforms[selectedPlatform].hashtagLimit} for {platforms[selectedPlatform].name})
              </p>
            </div>
          )}
        </div>

        {/* Generate Button */}
        <div className="flex justify-center">
          <button
            onClick={generateCaption}
            disabled={!topic.trim()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
          >
            Generate Caption
          </button>
        </div>

        {/* Generated Caption */}
        {generatedCaption && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Your Caption</h3>
              <button
                onClick={copyToClipboard}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Clipboard className="mr-1 h-4 w-4" />
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div className="bg-gray-50 rounded-md p-4">
              <p className="whitespace-pre-wrap text-gray-800">{generatedCaption}</p>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>{generatedCaption.length} / {platforms[selectedPlatform].characterLimit} characters</span>
              {includeHashtags && (
                <span>
                  {generatedCaption.match(/#\w+/g)?.length || 0} hashtags
                </span>
              )}
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Caption Writing Tips</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Keep your audience in mind when selecting tone and content</li>
            <li>Start with a hook to grab attention in the first line</li>
            <li>Include a call-to-action to encourage engagement</li>
            <li>Use emojis strategically to add personality</li>
            <li>Research trending hashtags in your niche for better reach</li>
            <li>Adapt your writing style to each platform's unique culture</li>
            <li>Test different caption styles to see what resonates with your audience</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}