"use client";

import { useState } from "react";
import { MessageSquare, Copy, RefreshCw } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

type Platform = "instagram" | "facebook" | "twitter" | "linkedin";
type Tone = "professional" | "casual" | "humorous" | "inspirational";

export default function SocialMediaCaptionGenerator() {
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [tone, setTone] = useState<Tone>("casual");
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [includeEmojis, setIncludeEmojis] = useState(true);
  const [includeCallToAction, setIncludeCallToAction] = useState(true);
  const [generatedCaptions, setGeneratedCaptions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Sample captions for each platform and tone
  const captionTemplates = {
    instagram: {
      professional: [
        "Elevate your [topic] strategy with these expert insights. Learn how to maximize your results and stay ahead of the competition. #[topic] #ProfessionalTips",
        "The latest trends in [topic] are changing how businesses operate. Here's what you need to know to adapt and thrive. #[topic] #BusinessStrategy",
        "Quality [topic] solutions require attention to detail. Our team delivers excellence in every project. #[topic] #ProfessionalServices"
      ],
      casual: [
        "Just hanging out with [topic] today! Anyone else obsessed with this? 😍 Drop a comment if you're a fan too! #[topic] #GoodVibes",
        "That moment when [topic] makes your whole day better ✨ What's your favorite thing about it? #[topic] #DailyJoy",
        "Weekend vibes with [topic] 🙌 Nothing better than taking time for what you love! #[topic] #WeekendFun"
      ],
      humorous: [
        "When [topic] is life but also your biggest challenge 😂 Who else can relate to this struggle? #[topic] #TheStruggleIsReal",
        "Me trying to explain [topic] to my friends who just don't get it 🤣 *cue confused faces* #[topic] #ExplainItToMe",
        "If [topic] were a person, it would definitely be the one bringing snacks to the party uninvited. And we love that! 🍕 #[topic] #JustForLaughs"
      ],
      inspirational: [
        "Every journey with [topic] begins with a single step. What amazing things could you achieve if you started today? ✨ #[topic] #Motivation",
        "The challenges of [topic] only make the victories sweeter. Keep pushing forward toward your dreams. 🌟 #[topic] #NeverGiveUp",
        "Let [topic] be the light that guides you through difficult times. You have the strength within you to overcome any obstacle. 💪 #[topic] #Inspiration"
      ]
    },
    facebook: {
      professional: [
        "Our latest insights on [topic] reveal important trends for businesses in 2023. Read our full analysis and discover how these changes might impact your strategy moving forward.",
        "We're excited to share our professional perspective on [topic]. After extensive research, we've compiled the key factors that contribute to success in this area.",
        "Looking to enhance your [topic] approach? Our team has developed a comprehensive framework that addresses common challenges and provides actionable solutions."
      ],
      casual: [
        "Hey friends! Just wanted to share some thoughts about [topic] today. Has anyone else been thinking about this lately? Let's chat in the comments!",
        "Spending my afternoon exploring [topic] and loving every minute of it! What are you all up to today?",
        "Nothing beats a good [topic] session to brighten up the day! Who else is a fan? Share your experiences below!"
      ],
      humorous: [
        "That awkward moment when you're deep into [topic] and someone asks what you're doing with your life. Um... being awesome, obviously! 😂",
        "My relationship status with [topic]: It's complicated. Sometimes we're best friends, sometimes we need space. Anyone else feel this way?",
        "If my browser history was made public, everyone would know about my unhealthy obsession with [topic]. No regrets though! 🤣"
      ],
      inspirational: [
        "Your journey with [topic] may not always be easy, but remember that every expert was once a beginner. Keep moving forward, one step at a time.",
        "Don't let fear stop you from exploring [topic]. The greatest growth happens outside your comfort zone. What will you discover today?",
        "When life presents challenges related to [topic], remember that these obstacles are opportunities to demonstrate your resilience and determination."
      ]
    },
    twitter: {
      professional: [
        "New insights on [topic] reveal opportunities for innovation and growth in today's market. #[topic] #BusinessStrategy",
        "Just published our analysis of [topic] trends for Q3. Key finding: adaptation is crucial for success. #[topic] #MarketAnalysis",
        "5 professional tips to enhance your [topic] approach and drive measurable results. #[topic] #ProfessionalDevelopment"
      ],
      casual: [
        "Currently obsessed with [topic]! Anyone have recommendations to share? #[topic] #JustCurious",
        "Friday thoughts: [topic] is underrated. That's the tweet. #[topic] #RandomThoughts",
        "Can't stop thinking about [topic] lately. Is this normal or should I seek help? 😅 #[topic]"
      ],
      humorous: [
        "Me: I'll just spend 5 minutes on [topic]. *3 hours later* Me: What year is it? #[topic] #TimeTravel",
        "My brain during important meetings: Remember that random [topic] fact from 2015? Now's the time! #[topic] #BrainFail",
        "No one: Absolutely no one: Me: Let me tell you about [topic] in excruciating detail! #[topic] #SorryNotSorry"
      ],
      inspirational: [
        "Your passion for [topic] today plants the seeds for tomorrow's success. Keep growing. #[topic] #Motivation",
        "Don't let doubts stop your [topic] journey. The path may be difficult, but the view at the top is worth it. #[topic] #Believe",
        "In a world of followers, be the one who innovates in [topic]. Your unique perspective matters. #[topic] #BeYourself"
      ]
    },
    linkedin: {
      professional: [
        "I'm excited to share my latest insights on [topic], drawing from 5+ years of experience in this field. What strategies have you found effective? #[topic] #ProfessionalDevelopment",
        "Our team recently completed a comprehensive analysis of [topic] trends across industries. The data reveals three key opportunities for growth that many organizations are missing. #[topic] #MarketInsights",
        "The landscape of [topic] is evolving rapidly. To stay competitive, professionals must adapt by developing these five critical skills. What would you add to this list? #[topic] #CareerDevelopment"
      ],
      casual: [
        "Just finished an interesting webinar on [topic]. The presenter shared some valuable perspectives that challenged my thinking. Has anyone else been exploring this area recently? #[topic] #ProfessionalLearning",
        "Taking a moment to appreciate how [topic] has evolved throughout my career. What professional developments have you found most impactful? #[topic] #CareerReflection",
        "Friday reflection: How [topic] continues to shape our industry in unexpected ways. What's your take on these changes? #[topic] #IndustryTrends"
      ],
      humorous: [
        "That moment when you're the only one excited about [topic] in a meeting... but you know it's the future! Anyone else been the lone enthusiast in their organization? #[topic] #WorkLifeHumor",
        "LinkedIn post formula: 1) Dramatic one-line paragraphs 2) Mention [topic] 3) Claim to have all the answers 4) Don't actually share any 5) #Inspired #Blessed #[topic] (Just kidding... or am I?)",
        "My professional development plan: 1. Learn about [topic] 2. Become slightly overconfident 3. Realize how much I don't know 4. Actual learning begins! Can anyone relate? #[topic] #LearningJourney"
      ],
      inspirational: [
        "The challenges I faced with [topic] taught me more than any success ever could. Embrace the difficulties in your professional journey—they're shaping you into the leader you're meant to become. #[topic] #LeadershipLessons",
        "Your expertise in [topic] isn't built overnight. It's forged through consistent effort, continuous learning, and the courage to push beyond comfortable boundaries. What professional mountain are you climbing today? #[topic] #ProfessionalGrowth",
        "When I started working with [topic], I doubted my abilities. Today, I'm helping others navigate this complex field. Remember: your current challenges are developing tomorrow's expertise. #[topic] #CareerDevelopment"
      ]
    }
  };

  // Hashtag suggestions for different topics
  const hashtagSuggestions: Record<string, string[]> = {
    marketing: ["#MarketingTips", "#DigitalMarketing", "#ContentStrategy", "#MarketingLife"],
    fitness: ["#FitnessGoals", "#WorkoutMotivation", "#HealthyLifestyle", "#FitnessJourney"],
    food: ["#FoodLover", "#Foodie", "#FoodPhotography", "#RecipeShare"],
    travel: ["#TravelGram", "#Wanderlust", "#TravelPhotography", "#ExploreMore"],
    business: ["#Entrepreneur", "#BusinessTips", "#SmallBusiness", "#BusinessGrowth"],
    technology: ["#TechNews", "#Innovation", "#DigitalTransformation", "#TechTrends"],
    fashion: ["#StyleInspo", "#FashionTrends", "#OOTD", "#StyleGuide"],
    beauty: ["#BeautyTips", "#SkincareTips", "#MakeupLover", "#BeautyRoutine"],
    education: ["#Learning", "#EducationMatters", "#StudentLife", "#TeacherLife"],
    photography: ["#PhotoOfTheDay", "#PhotographyLovers", "#VisualStory", "#CameraSkills"]
  };

  // Call to action templates
  const ctaTemplates = {
    instagram: [
      "Double tap if you agree! 👆",
      "Save this post for later! 🔖",
      "Tag someone who needs to see this! 👥",
      "Share your thoughts in the comments below! 💭"
    ],
    facebook: [
      "Like and share if you found this helpful!",
      "Comment below with your experience!",
      "What are your thoughts on this? Let us know below!",
      "Tag a friend who would appreciate this information!"
    ],
    twitter: [
      "RT if you agree!",
      "Share your thoughts in the replies!",
      "Like and bookmark for later!",
      "What's your take on this? Reply below!"
    ],
    linkedin: [
      "What's your experience with this? I'd love to hear your thoughts in the comments.",
      "If you found this valuable, consider sharing it with your network.",
      "Who in your network would benefit from this information? Tag them below.",
      "Agree or disagree? Let's start a professional discussion in the comments."
    ]
  };

  // Emoji sets for different tones
  const emojiSets = {
    professional: ["📊", "📈", "💼", "🔍", "📝", "✅", "📌", "🔑", "📢", "🎯"],
    casual: ["😊", "✨", "👍", "🙌", "💕", "🌟", "🎉", "😍", "👏", "💯"],
    humorous: ["😂", "🤣", "😅", "🙃", "😜", "🤪", "😎", "🤦‍♀️", "🤷‍♂️", "👻"],
    inspirational: ["💪", "🌈", "⭐", "🔆", "🌱", "🚀", "🌞", "💫", "🌠", "🙏"]
  };

  const generateCaptions = () => {
    if (!topic.trim()) return;
    
    setIsGenerating(true);
    
    // Simulate generation delay
    setTimeout(() => {
      const templates = captionTemplates[platform][tone];
      const generatedResults: string[] = [];
      
      // Generate 3 captions
      for (let i = 0; i < 3; i++) {
        // Select a template randomly
        const templateIndex = Math.floor(Math.random() * templates.length);
        let caption = templates[templateIndex].replace(/\[topic\]/g, topic);
        
        // Add hashtags if enabled
        if (includeHashtags) {
          const topicKey = Object.keys(hashtagSuggestions).find(key => 
            topic.toLowerCase().includes(key.toLowerCase())
          );
          
          const hashtags = topicKey 
            ? hashtagSuggestions[topicKey].slice(0, 3).join(" ") 
            : `#${topic.replace(/\s+/g, "")} #Content #Social`;
          
          if (!caption.includes("#")) {
            caption += "\n\n" + hashtags;
          }
        }
        
        // Add emojis if enabled
        if (includeEmojis) {
          const emojis = emojiSets[tone];
          const randomEmojis = Array.from({ length: 2 }, () => 
            emojis[Math.floor(Math.random() * emojis.length)]
          ).join(" ");
          
          // Add emojis at the beginning or end randomly
          if (Math.random() > 0.5) {
            caption = randomEmojis + " " + caption;
          } else {
            caption = caption + " " + randomEmojis;
          }
        }
        
        // Add call to action if enabled
        if (includeCallToAction) {
          const ctas = ctaTemplates[platform];
          const randomCta = ctas[Math.floor(Math.random() * ctas.length)];
          caption += "\n\n" + randomCta;
        }
        
        generatedResults.push(caption);
      }
      
      setGeneratedCaptions(generatedResults);
      setIsGenerating(false);
    }, 1000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <ToolLayout
      title="Social Media Caption Generator"
      description="Create engaging captions for social posts"
      icon={MessageSquare}
      gradient="from-pink-500 to-rose-500"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Generate Your Caption</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                What's your post about?
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., digital marketing tips, new product launch, behind the scenes"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Platform
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as Platform)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                >
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="twitter">Twitter</option>
                  <option value="linkedin">LinkedIn</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tone
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as Tone)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                >
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="humorous">Humorous</option>
                  <option value="inspirational">Inspirational</option>
                </select>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center">
                <input
                  id="hashtags"
                  type="checkbox"
                  checked={includeHashtags}
                  onChange={(e) => setIncludeHashtags(e.target.checked)}
                  className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                />
                <label htmlFor="hashtags" className="ml-2 block text-sm text-gray-700">
                  Include hashtags
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="emojis"
                  type="checkbox"
                  checked={includeEmojis}
                  onChange={(e) => setIncludeEmojis(e.target.checked)}
                  className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                />
                <label htmlFor="emojis" className="ml-2 block text-sm text-gray-700">
                  Include emojis
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="cta"
                  type="checkbox"
                  checked={includeCallToAction}
                  onChange={(e) => setIncludeCallToAction(e.target.checked)}
                  className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                />
                <label htmlFor="cta" className="ml-2 block text-sm text-gray-700">
                  Include call to action
                </label>
              </div>
            </div>
            
            <div>
              <button
                onClick={generateCaptions}
                disabled={!topic.trim() || isGenerating}
                className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 disabled:bg-pink-300"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="animate-spin -ml-1 mr-2 h-4 w-4" />
                    Generating...
                  </>
                ) : (
                  "Generate Captions"
                )}
              </button>
            </div>
          </div>
        </div>
        
        {generatedCaptions.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Generated Captions</h2>
            <div className="space-y-4">
              {generatedCaptions.map((caption, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg relative group">
                  <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans">
                    {caption}
                  </pre>
                  <button
                    onClick={() => copyToClipboard(caption)}
                    className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Copy to clipboard"
                  >
                    <Copy className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
              ))}
              
              <button
                onClick={generateCaptions}
                className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Generate More Captions
              </button>
            </div>
          </div>
        )}
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Caption Writing Tips</h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start">
              <div className="mr-2 text-pink-500">•</div>
              <p>Keep Instagram captions under 125 characters for optimal display without truncation</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-pink-500">•</div>
              <p>Place important information at the beginning of your caption</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-pink-500">•</div>
              <p>Use line breaks to improve readability and visual appeal</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-pink-500">•</div>
              <p>Include a clear call-to-action to boost engagement</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-pink-500">•</div>
              <p>For Instagram, place hashtags at the end or in the first comment</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-pink-500">•</div>
              <p>Use questions to encourage comments and engagement</p>
            </li>
            <li className="flex items-start">
              <div className="mr-2 text-pink-500">•</div>
              <p>Maintain brand voice consistency across all platforms</p>
            </li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}