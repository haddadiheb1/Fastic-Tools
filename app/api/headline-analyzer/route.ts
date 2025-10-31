import { NextRequest, NextResponse } from 'next/server';
import { isNonEmptyString } from '../utils/validation';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { logger } from '../utils/logger';

// MiniMax M2 AI Configuration
const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;
const MINIMAX_API_URL = "https://openrouter.ai/api/v1";
const MINIMAX_MODEL = "minimax/minimax-m2:free";

// Validate API key
if (!MINIMAX_API_KEY) {
  console.error('❌ MINIMAX_API_KEY not configured in environment variables');
}

/**
 * POST /api/headline-analyzer
 * Analyzes a headline using AI-powered analysis with MiniMax M2
 */
export async function POST(request: NextRequest) {
  logger.info('Headline analyzer API called');
  
  try {
    const body = await request.json();
    const { headline } = body;

    // Validate input
    if (!isNonEmptyString(headline)) {
      logger.warn('Invalid headline provided', { headline });
      return errors.badRequest('Please provide a valid headline to analyze');
    }

    if (headline.length > 200) {
      logger.warn('Headline too long', { length: headline.length });
      return errors.badRequest('Headline must be 200 characters or less');
    }

    logger.info('Processing headline analysis', { 
      headline: headline.substring(0, 50) + (headline.length > 50 ? '...' : ''),
      length: headline.length 
    });

    // Generate AI-powered analysis
    const analysis = await generateAIHeadlineAnalysis(headline);
    
    logger.info('Headline analysis completed successfully', {
      overallScore: analysis.scores?.overallScore,
      aiGenerated: analysis.aiGenerated !== false
    });

    return successResponse(analysis);

  } catch (error: any) {
    logger.error('Error in headline analyzer API', {
      error: error.message,
      stack: error.stack
    });

    // Handle specific error types
    if (error.message?.includes('API key')) {
      return errors.serverError('AI analysis service is temporarily unavailable');
    }
    
    if (error.message?.includes('rate limit')) {
      return errors.serverError('Rate limit exceeded. Please try again later');
    }
    
    if (error.message?.includes('network') || error.message?.includes('fetch')) {
      return errors.serverError('Network error occurred. Please try again');
    }

    return errors.serverError('Failed to analyze headline');
  }
}

/**
 * Generate AI-powered headline analysis using MiniMax M2
 */
async function generateAIHeadlineAnalysis(headline: string) {
  try {
    logger.info('Starting AI headline analysis');
    
    // Get basic metrics first
    const basicMetrics = analyzeHeadlineBasics(headline);
    
    // Create AI prompt
    const prompt = createHeadlineAnalysisPrompt(headline, basicMetrics);
    
    // Call MiniMax API
    const aiResponse = await callMiniMaxAPI(prompt);
    
    // Parse AI response
    const aiAnalysis = parseAIAnalysisResponse(aiResponse);
    
    // Combine basic metrics with AI insights
    const finalAnalysis = combineAnalysis(basicMetrics, aiAnalysis);
    
    logger.info('AI headline analysis completed successfully');
    return { ...finalAnalysis, aiGenerated: true };
    
  } catch (error: any) {
    logger.error('AI analysis failed, using fallback', { error: error.message });
    return generateFallbackAnalysis(headline);
  }
}

/**
 * Create detailed prompt for MiniMax M2 API
 */
function createHeadlineAnalysisPrompt(headline: string, basicMetrics: any): string {
  return `You are an expert headline analyzer and copywriting specialist. Analyze the following headline and provide a comprehensive analysis in JSON format.

Headline: "${headline}"

Basic Metrics:
- Word Count: ${basicMetrics.metrics.wordCount}
- Character Count: ${basicMetrics.metrics.charCount}
- Emotional Words: ${basicMetrics.metrics.emotionalWords}
- Power Words: ${basicMetrics.metrics.powerWords}

Please provide a detailed analysis in the following JSON format:
{
  "overallScore": (number 0-100),
  "clickworthiness": (number 0-100),
  "emotionalImpact": (number 0-100),
  "clarity": (number 0-100),
  "urgency": (number 0-100),
  "curiosity": (number 0-100),
  "specificity": (number 0-100),
  "sentiment": "positive|negative|neutral",
  "targetAudience": "description of target audience",
  "headlineType": "type of headline",
  "insights": ["insight 1", "insight 2", "insight 3"],
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"],
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "improvementPotential": "High|Medium|Low",
  "suggestedHeadlines": [
    {
      "headline": "improved headline 1",
      "reason": "why this is better",
      "score": (estimated score 0-100)
    },
    {
      "headline": "improved headline 2", 
      "reason": "why this is better",
      "score": (estimated score 0-100)
    },
    {
      "headline": "improved headline 3",
      "reason": "why this is better", 
      "score": (estimated score 0-100)
    }
  ]
}

Focus on:
1. Engagement potential and click-through rate optimization
2. Emotional resonance and psychological triggers
3. Clarity and readability
4. SEO and social media performance
5. Industry best practices and conversion optimization

Provide actionable, specific recommendations for improvement.`;
}

/**
 * Call MiniMax M2 API for headline analysis
 */
async function callMiniMaxAPI(prompt: string): Promise<string> {
  const requestBody = {
    model: MINIMAX_MODEL,
    messages: [
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 1500
  };

  logger.info('Calling MiniMax API for headline analysis');

  const response = await fetch(`${MINIMAX_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${MINIMAX_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    logger.error('MiniMax API error', {
      status: response.status,
      statusText: response.statusText,
      error: errorText
    });

    if (response.status === 401) {
      throw new Error('API key authentication failed');
    } else if (response.status === 429) {
      throw new Error('Rate limit exceeded');
    } else if (response.status >= 500) {
      throw new Error('AI service temporarily unavailable');
    } else {
      throw new Error(`AI API error: ${response.status}`);
    }
  }

  const data = await response.json();
  
  if (!data.choices || !data.choices[0] || !data.choices[0].message) {
    logger.error('Invalid API response structure', { data });
    throw new Error('Invalid response from AI service');
  }

  return data.choices[0].message.content;
}

/**
 * Parse AI analysis response and extract structured data
 */
function parseAIAnalysisResponse(aiResponse: string) {
  try {
    // Try to extract JSON from the response
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in AI response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    
    // Validate and normalize the response
    return {
      overallScore: Math.min(100, Math.max(0, parsed.overallScore || 50)),
      clickworthiness: Math.min(100, Math.max(0, parsed.clickworthiness || 50)),
      emotionalImpact: Math.min(100, Math.max(0, parsed.emotionalImpact || 50)),
      clarity: Math.min(100, Math.max(0, parsed.clarity || 50)),
      urgency: Math.min(100, Math.max(0, parsed.urgency || 50)),
      curiosity: Math.min(100, Math.max(0, parsed.curiosity || 50)),
      specificity: Math.min(100, Math.max(0, parsed.specificity || 50)),
      sentiment: parsed.sentiment || 'neutral',
      targetAudience: parsed.targetAudience || 'General audience',
      headlineType: parsed.headlineType || 'Informational',
      insights: Array.isArray(parsed.insights) ? parsed.insights.slice(0, 5) : ['AI analysis completed'],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 5) : ['Consider optimizing for better engagement'],
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.slice(0, 3) : [],
      improvementPotential: parsed.improvementPotential || 'Medium',
      suggestedHeadlines: Array.isArray(parsed.suggestedHeadlines) 
        ? parsed.suggestedHeadlines.slice(0, 3).map((suggestion: any) => ({
            headline: suggestion.headline || 'Improved headline',
            reason: suggestion.reason || 'Better engagement potential',
            score: Math.min(100, Math.max(0, suggestion.score || 70))
          }))
        : [
            { headline: 'Optimized Headline Version', reason: 'Enhanced for better engagement', score: 75 },
            { headline: 'Alternative Approach', reason: 'Different angle for broader appeal', score: 70 },
            { headline: 'Power Word Enhanced', reason: 'Includes compelling action words', score: 80 }
          ]
    };
  } catch (error: any) {
    logger.warn('Failed to parse AI response, using default analysis', { error: error?.message || 'Unknown error' });
    
    // Return default analysis if parsing fails
    return {
      overallScore: 60,
      clickworthiness: 60,
      emotionalImpact: 50,
      clarity: 70,
      urgency: 40,
      curiosity: 50,
      specificity: 60,
      sentiment: 'neutral',
      targetAudience: 'General audience',
      headlineType: 'Informational',
      insights: ['Analysis completed with basic metrics'],
      suggestions: ['Consider adding more engaging elements to your headline'],
      strengths: ['Clear structure'],
      weaknesses: ['Could be more engaging'],
      improvementPotential: 'Medium',
      suggestedHeadlines: [
        { headline: 'Enhanced Version of Your Headline', reason: 'Improved clarity and engagement', score: 75 },
        { headline: 'Alternative Approach to Your Topic', reason: 'Different perspective for broader appeal', score: 70 },
        { headline: 'Optimized Headline with Power Words', reason: 'Added compelling language', score: 80 }
      ]
    };
  }
}

/**
 * Combine basic metrics with AI analysis
 */
function combineAnalysis(basicMetrics: any, aiAnalysis: any) {
  return {
    metrics: {
      ...basicMetrics.metrics,
      sentiment: aiAnalysis.sentiment,
      targetAudience: aiAnalysis.targetAudience,
      headlineType: aiAnalysis.headlineType
    },
    scores: {
      ...basicMetrics.scores,
      overallScore: aiAnalysis.overallScore,
      clickworthiness: aiAnalysis.clickworthiness,
      emotionalImpact: aiAnalysis.emotionalImpact,
      clarity: aiAnalysis.clarity,
      urgency: aiAnalysis.urgency,
      curiosity: aiAnalysis.curiosity,
      specificity: aiAnalysis.specificity
    },
    insights: aiAnalysis.insights,
    suggestions: aiAnalysis.suggestions,
    strengths: aiAnalysis.strengths,
    weaknesses: aiAnalysis.weaknesses,
    improvementPotential: aiAnalysis.improvementPotential
  };
}

/**
 * Generate fallback analysis when AI fails
 */
function generateFallbackAnalysis(headline: string) {
  logger.info('Using fallback headline analysis');
  
  const basicAnalysis = analyzeHeadlineBasics(headline);
  
  return {
    ...basicAnalysis,
    aiGenerated: false,
    metadata: {
      fallbackUsed: true,
      reason: 'AI analysis failed'
    }
  };
}

/**
 * Basic headline analysis (fallback method)
 */
function analyzeHeadlineBasics(headline: string) {
  // Word count
  const words = headline.trim().split(/\s+/);
  const wordCount = words.length;
  const charCount = headline.length;

  // Predefined word lists
  const emotionalWords = [
    'amazing', 'incredible', 'shocking', 'unbelievable', 'stunning', 'mind-blowing',
    'revolutionary', 'breakthrough', 'exclusive', 'secret', 'hidden', 'forbidden',
    'ultimate', 'essential', 'critical', 'urgent', 'important', 'vital'
  ];

  const powerWords = [
    'free', 'new', 'proven', 'results', 'easy', 'quick', 'fast', 'instant',
    'guaranteed', 'effective', 'powerful', 'advanced', 'professional', 'expert',
    'complete', 'comprehensive', 'step-by-step', 'detailed'
  ];

  const commonWords = [
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have',
    'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should'
  ];

  // Count word types
  const lowerWords = words.map(word => word.toLowerCase().replace(/[^\w]/g, ''));
  const emotionalCount = lowerWords.filter(word => emotionalWords.includes(word)).length;
  const powerCount = lowerWords.filter(word => powerWords.includes(word)).length;
  const commonCount = lowerWords.filter(word => commonWords.includes(word)).length;

  // Calculate scores
  const lengthScore = Math.max(0, Math.min(100, 100 - Math.abs(wordCount - 6) * 10));
  const wordBalanceScore = Math.max(0, 100 - (commonCount / wordCount) * 100);
  const emotionScore = Math.min(100, emotionalCount * 25);
  const powerScore = Math.min(100, powerCount * 20);
  const uncommonScore = Math.max(0, 100 - (commonCount / wordCount) * 100);
  const overallScore = Math.round((lengthScore + wordBalanceScore + emotionScore + powerScore + uncommonScore) / 5);

  // Determine headline type
  let headlineType = 'Informational';
  if (emotionalCount > 0) headlineType = 'Emotional';
  if (powerCount > 1) headlineType = 'Power-driven';
  if (headline.includes('?')) headlineType = 'Question-based';
  if (headline.includes('How to') || headline.includes('Ways to')) headlineType = 'How-to';

  // Generate basic suggestions
  const suggestions = [];
  if (wordCount < 4) suggestions.push('Consider adding more descriptive words to your headline');
  if (wordCount > 10) suggestions.push('Try to make your headline more concise');
  if (emotionalCount === 0) suggestions.push('Add emotional words to increase engagement');
  if (powerCount === 0) suggestions.push('Include power words to make your headline more compelling');
  if (commonCount / wordCount > 0.6) suggestions.push('Reduce common words and use more specific terms');

  // Generate basic headline suggestions
  const suggestedHeadlines = [];
  
  if (emotionalCount === 0) {
    suggestedHeadlines.push({
      headline: `Amazing ${headline}`,
      reason: 'Added emotional word for better engagement',
      score: Math.min(100, overallScore + 15)
    });
  }
  
  if (powerCount === 0) {
    suggestedHeadlines.push({
      headline: `Proven ${headline}`,
      reason: 'Added power word for more impact',
      score: Math.min(100, overallScore + 12)
    });
  }
  
  if (wordCount > 10) {
    const shorterHeadline = words.slice(0, 8).join(' ');
    suggestedHeadlines.push({
      headline: shorterHeadline,
      reason: 'Shortened for better readability',
      score: Math.min(100, overallScore + 10)
    });
  }
  
  // Ensure we always have at least 3 suggestions
  while (suggestedHeadlines.length < 3) {
    const fallbackSuggestions: Array<{ headline: string; reason: string; score: number }> = [
      { headline: `${headline} - Complete Guide`, reason: 'Added specificity for clarity', score: overallScore + 8 },
      { headline: `How to ${headline}`, reason: 'Converted to actionable format', score: overallScore + 10 },
      { headline: `${headline}: What You Need to Know`, reason: 'Added curiosity element', score: overallScore + 7 }
    ];
    
    const nextSuggestion: { headline: string; reason: string; score: number } | undefined = fallbackSuggestions[suggestedHeadlines.length];
    if (nextSuggestion) {
      suggestedHeadlines.push({
        ...nextSuggestion,
        score: Math.min(100, Math.max(0, nextSuggestion.score))
      });
    } else {
      break;
    }
  }

  return {
    metrics: {
      wordCount,
      charCount,
      emotionalWords: emotionalCount,
      powerWords: powerCount,
      commonWords: commonCount,
      sentiment: 'neutral',
      headlineType
    },
    scores: {
      overallScore,
      lengthScore,
      wordBalanceScore,
      emotionScore,
      powerScore,
      uncommonScore,
      clickworthiness: overallScore,
      emotionalImpact: emotionScore,
      clarity: wordBalanceScore,
      urgency: powerScore,
      curiosity: emotionScore,
      specificity: uncommonScore
    },
    suggestions,
    insights: [`Your headline has ${wordCount} words and scores ${overallScore}/100 overall.`],
    strengths: [],
    weaknesses: [],
    improvementPotential: overallScore < 70 ? 'High' : overallScore < 85 ? 'Medium' : 'Low',
    suggestedHeadlines: suggestedHeadlines.slice(0, 3)
  };
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function PUT() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function PATCH() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}