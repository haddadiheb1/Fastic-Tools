import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isNonEmptyString, isOneOf } from '../utils/validation';
import { logger } from '../utils/logger';

// Supported schema types (expanded list)
const SCHEMA_TYPES = [
  'Article', 'Product', 'LocalBusiness', 'Event', 'FAQ', 'Organization',
  'Recipe', 'Review', 'Course', 'JobPosting', 'WebSite', 'BreadcrumbList',
  'VideoObject', 'ImageObject', 'SoftwareApplication', 'Book', 'Movie',
  'Restaurant', 'Hotel', 'RealEstateProperty', 'Service'
];

// MiniMax M2 API Configuration
const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;
const MINIMAX_API_URL = "https://openrouter.ai/api/v1";
const MINIMAX_MODEL = "minimax/minimax-m2:free";

// Validate API key
if (!MINIMAX_API_KEY) {
  console.error('❌ MINIMAX_API_KEY not configured in environment variables');
}

// Schema type configurations
const SCHEMA_CONFIGS = {
  Article: {
    requiredFields: ['headline', 'description', 'author'],
    optionalFields: ['datePublished', 'publisher', 'image', 'url'],
    description: 'News articles, blog posts, and editorial content'
  },
  Product: {
    requiredFields: ['name', 'description'],
    optionalFields: ['brand', 'price', 'currency', 'availability', 'sku', 'image', 'url'],
    description: 'Physical or digital products for sale'
  },
  LocalBusiness: {
    requiredFields: ['name', 'address'],
    optionalFields: ['telephone', 'openingHours', 'url', 'description'],
    description: 'Local businesses with physical locations'
  },
  Event: {
    requiredFields: ['name', 'startDate'],
    optionalFields: ['endDate', 'location', 'description', 'organizer', 'url'],
    description: 'Events, conferences, concerts, and gatherings'
  },
  FAQ: {
    requiredFields: ['questions'],
    optionalFields: ['name', 'description'],
    description: 'Frequently Asked Questions pages'
  },
  Organization: {
    requiredFields: ['name'],
    optionalFields: ['url', 'logo', 'description', 'contactPoint', 'socialProfiles'],
    description: 'Companies, non-profits, and other organizations'
  },
  Recipe: {
    requiredFields: ['name', 'ingredients', 'instructions'],
    optionalFields: ['cookTime', 'prepTime', 'servings', 'nutrition', 'image'],
    description: 'Cooking recipes and food preparation instructions'
  },
  Review: {
    requiredFields: ['itemReviewed', 'reviewRating', 'author'],
    optionalFields: ['reviewBody', 'datePublished'],
    description: 'Product, service, or business reviews'
  },
  Course: {
    requiredFields: ['name', 'description', 'provider'],
    optionalFields: ['courseCode', 'instructor', 'duration', 'url'],
    description: 'Educational courses and training programs'
  },
  JobPosting: {
    requiredFields: ['title', 'description', 'hiringOrganization'],
    optionalFields: ['location', 'salary', 'employmentType', 'datePosted'],
    description: 'Job listings and employment opportunities'
  },
  WebSite: {
    requiredFields: ['name', 'url'],
    optionalFields: ['description', 'publisher', 'potentialAction'],
    description: 'Website and web application information'
  },
  BreadcrumbList: {
    requiredFields: ['itemListElement'],
    optionalFields: ['name', 'description'],
    description: 'Navigation breadcrumb trails'
  },
  VideoObject: {
    requiredFields: ['name', 'description', 'contentUrl'],
    optionalFields: ['duration', 'uploadDate', 'thumbnail', 'embedUrl'],
    description: 'Video content and media files'
  },
  ImageObject: {
    requiredFields: ['contentUrl'],
    optionalFields: ['name', 'description', 'width', 'height', 'encodingFormat'],
    description: 'Images and visual content'
  },
  SoftwareApplication: {
    requiredFields: ['name', 'operatingSystem'],
    optionalFields: ['description', 'version', 'downloadUrl', 'price'],
    description: 'Software applications and mobile apps'
  },
  Book: {
    requiredFields: ['name', 'author'],
    optionalFields: ['isbn', 'publisher', 'datePublished', 'description'],
    description: 'Books and written publications'
  },
  Movie: {
    requiredFields: ['name'],
    optionalFields: ['director', 'actor', 'datePublished', 'description', 'duration'],
    description: 'Movies and film content'
  },
  Restaurant: {
    requiredFields: ['name', 'address'],
    optionalFields: ['telephone', 'openingHours', 'menu', 'priceRange', 'cuisine'],
    description: 'Restaurants and dining establishments'
  },
  Hotel: {
    requiredFields: ['name', 'address'],
    optionalFields: ['telephone', 'checkinTime', 'checkoutTime', 'amenityFeature'],
    description: 'Hotels and accommodation services'
  },
  RealEstateProperty: {
    requiredFields: ['name', 'address'],
    optionalFields: ['price', 'numberOfRooms', 'floorSize', 'propertyType'],
    description: 'Real estate listings and properties'
  },
  Service: {
    requiredFields: ['name', 'description'],
    optionalFields: ['provider', 'areaServed', 'offers', 'url'],
    description: 'Professional services and offerings'
  }
};

/**
 * Schema Markup Generator API endpoint
 * Generates AI-enhanced JSON-LD schema markup based on provided data
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    logger.info('Schema Markup Generator API request received', {
      timestamp: new Date().toISOString(),
      userAgent: request.headers.get('user-agent')
    });
    
    // Parse request body
    const body = await request.json();
    const { schemaType, data, useAI = true, customPrompt } = body;
    
    // Validate inputs
    if (!isNonEmptyString(schemaType)) {
      logger.warn('Schema Markup Generator API validation failed: missing schema type');
      return errors.validationError('Schema type is required', { field: 'schemaType' });
    }
    
    if (!isOneOf(schemaType, SCHEMA_TYPES)) {
      logger.warn(`Schema Markup Generator API validation failed: invalid schema type: ${schemaType}`);
      return errors.validationError('Invalid schema type', { 
        field: 'schemaType',
        allowedValues: SCHEMA_TYPES 
      });
    }
    
    if (!data || typeof data !== 'object') {
      logger.warn('Schema Markup Generator API validation failed: missing data object');
      return errors.validationError('Data object is required', { field: 'data' });
    }

    // Log request parameters
    logger.info('Processing schema generation request', {
      schemaType,
      useAI,
      dataFields: Object.keys(data).length,
      hasCustomPrompt: !!customPrompt
    });
    
    // Generate schema markup
    const result = useAI 
      ? await generateAIEnhancedSchema(schemaType, data, customPrompt)
      : generateBasicSchema(schemaType, data);
    
    const processingTime = Date.now() - startTime;
    
    logger.info('Schema Markup Generator API request successful', {
      processingTimeMs: processingTime,
      schemaType,
      aiEnhanced: useAI,
      schemaSize: JSON.stringify(result.schema).length
    });
    
    return successResponse(result);
  } catch (error) {
    const processingTime = Date.now() - startTime;
    
    logger.error('Schema Markup Generator API error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      processingTimeMs: processingTime
    });
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return errors.serverError('AI service authentication failed');
      }
      if (error.message.includes('rate limit')) {
        return errors.serverError('AI service rate limit exceeded. Please try again later.');
      }
      if (error.message.includes('network') || error.message.includes('fetch')) {
        return errors.serverError('AI service temporarily unavailable. Please try again.');
      }
    }
    
    return errors.serverError('Failed to generate schema markup');
  }
}

/**
 * Generate AI-enhanced schema markup using MiniMax M2
 */
async function generateAIEnhancedSchema(
  schemaType: string, 
  inputData: Record<string, any>,
  customPrompt?: string
) {
  const schemaConfig = SCHEMA_CONFIGS[schemaType as keyof typeof SCHEMA_CONFIGS];
  
  // Create AI prompt for schema enhancement
  const prompt = createSchemaPrompt(schemaType, inputData, schemaConfig, customPrompt);
  
  try {
    // Call MiniMax M2 API
    const aiResponse = await callMiniMaxAPI(prompt);
    
    // Parse AI response and extract enhanced schema
    const enhancedData = parseAIResponse(aiResponse, schemaType);
    
    // Generate final schema with AI enhancements
    const schema = generateSchema(schemaType, { ...inputData, ...enhancedData });
    
    // Clean up the schema
    const cleanSchema = cleanSchemaObject(schema);
    
    return {
      schema: cleanSchema,
      scriptTag: `<script type="application/ld+json">\n${JSON.stringify(cleanSchema, null, 2)}\n</script>`,
      aiEnhanced: true,
      schemaType,
      metadata: {
        originalFields: Object.keys(inputData).length,
        enhancedFields: Object.keys(enhancedData).length,
        totalFields: Object.keys({ ...inputData, ...enhancedData }).length
      }
    };
  } catch (error) {
    logger.error('AI schema enhancement failed, falling back to basic generation', {
      error: error instanceof Error ? error.message : 'Unknown error',
      schemaType
    });
    
    // Fallback to basic generation
    return generateBasicSchema(schemaType, inputData);
  }
}

/**
 * Generate basic schema markup without AI enhancement
 */
function generateBasicSchema(schemaType: string, data: Record<string, any>) {
  const schema = generateSchema(schemaType, data);
  const cleanSchema = cleanSchemaObject(schema);
  
  return {
    schema: cleanSchema,
    scriptTag: `<script type="application/ld+json">\n${JSON.stringify(cleanSchema, null, 2)}\n</script>`,
    aiEnhanced: false,
    schemaType,
    metadata: {
      totalFields: Object.keys(data).length,
      fallbackUsed: false
    }
  };
}

/**
 * Create optimized prompt for MiniMax M2
 */
function createSchemaPrompt(
  schemaType: string,
  inputData: Record<string, any>,
  schemaConfig: any,
  customPrompt?: string
): string {
  const basePrompt = `You are an expert in Schema.org structured data markup. Enhance and optimize the provided data for a ${schemaType} schema.

Schema Type: ${schemaType}
Description: ${schemaConfig.description}

Input Data:
${JSON.stringify(inputData, null, 2)}

Required Fields: ${schemaConfig.requiredFields.join(', ')}
Optional Fields: ${schemaConfig.optionalFields.join(', ')}

${customPrompt ? `Additional Instructions: ${customPrompt}` : ''}

Please enhance the data by:
1. Improving descriptions to be more SEO-friendly and informative
2. Adding missing optional fields where appropriate
3. Ensuring all data follows Schema.org best practices
4. Optimizing for search engine visibility
5. Adding relevant structured data properties

Respond with a JSON object containing only the enhanced/additional fields (don't repeat unchanged input data):
{
  "enhancedField1": "enhanced value",
  "newField2": "new value",
  "improvedDescription": "SEO-optimized description"
}

Focus on quality and accuracy. Only include fields that add real value to the schema markup.`;

  return basePrompt;
}

/**
 * Call MiniMax M2 API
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
    temperature: 0.3,
    max_tokens: 1500,
    top_p: 0.9
  };

  logger.info('Calling MiniMax M2 API for schema enhancement', {
    model: MINIMAX_MODEL,
    promptLength: prompt.length,
    temperature: requestBody.temperature
  });

  const response = await fetch(`${MINIMAX_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${MINIMAX_API_KEY}`,
      'HTTP-Referer': 'https://fastic-tools.com',
      'X-Title': 'Fastic Tools - Schema Markup Generator'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    logger.error('MiniMax API request failed', {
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
      throw new Error(`AI API request failed: ${response.status}`);
    }
  }

  const data = await response.json();
  
  if (!data.choices || !data.choices[0] || !data.choices[0].message) {
    throw new Error('Invalid AI API response format');
  }

  logger.info('MiniMax API response received', {
    usage: data.usage,
    finishReason: data.choices[0].finish_reason
  });

  return data.choices[0].message.content;
}

/**
 * Parse AI response and extract enhanced data
 */
function parseAIResponse(aiResponse: string, schemaType: string): Record<string, any> {
  try {
    // Try to parse as JSON first
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed;
    }
  } catch (error) {
    logger.warn('Failed to parse AI response as JSON, using fallback', {
      error: error instanceof Error ? error.message : 'Unknown error',
      schemaType
    });
  }
  
  // Fallback: return empty object if parsing fails
  return {};
}

/**
 * Generate schema markup based on type and data
 */
function generateSchema(type: string, data: Record<string, any>) {
  const baseSchema = {
    '@context': 'https://schema.org',
    '@type': type
  };
  
  switch (type) {
    case 'Article':
      return {
        ...baseSchema,
        headline: data.headline || '',
        description: data.description || '',
        image: data.image || undefined,
        datePublished: data.datePublished || data.publishDate || undefined,
        dateModified: data.dateModified || undefined,
        author: data.author ? {
          '@type': 'Person',
          name: data.author
        } : undefined,
        publisher: data.publisher ? {
          '@type': 'Organization',
          name: data.publisher,
          logo: data.publisherLogo ? {
            '@type': 'ImageObject',
            url: data.publisherLogo
          } : undefined
        } : undefined,
        url: data.url || undefined
      };
      
    case 'Product':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || '',
        image: data.image || undefined,
        brand: data.brand ? {
          '@type': 'Brand',
          name: data.brand
        } : undefined,
        offers: (data.price || data.currency) ? {
          '@type': 'Offer',
          price: data.price || undefined,
          priceCurrency: data.currency || 'USD',
          availability: data.availability ? `https://schema.org/${data.availability}` : undefined,
          sku: data.sku || undefined
        } : undefined,
        url: data.url || undefined,
        sku: data.sku || undefined
      };
      
    case 'LocalBusiness':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || undefined,
        address: {
          '@type': 'PostalAddress',
          streetAddress: data.streetAddress || data.address?.streetAddress || '',
          addressLocality: data.addressLocality || data.city || data.address?.city || '',
          addressRegion: data.addressRegion || data.region || data.address?.region || '',
          postalCode: data.postalCode || data.address?.postalCode || '',
          addressCountry: data.addressCountry || data.country || data.address?.country || ''
        },
        telephone: data.telephone || undefined,
        openingHours: data.openingHours || undefined,
        url: data.url || undefined
      };
      
    case 'Event':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || undefined,
        startDate: data.startDate || '',
        endDate: data.endDate || undefined,
        location: data.location || data.locationName ? {
          '@type': 'Place',
          name: data.locationName || data.location || '',
          address: (data.streetAddress || data.city) ? {
            '@type': 'PostalAddress',
            streetAddress: data.streetAddress || '',
            addressLocality: data.city || '',
            addressRegion: data.region || '',
            postalCode: data.postalCode || '',
            addressCountry: data.country || ''
          } : undefined
        } : undefined,
        organizer: data.organizer ? {
          '@type': 'Organization',
          name: data.organizer
        } : undefined,
        url: data.url || undefined
      };
      
    case 'FAQ':
      return {
        ...baseSchema,
        '@type': 'FAQPage',
        name: data.name || undefined,
        description: data.description || undefined,
        mainEntity: Array.isArray(data.questions) ? data.questions.map((q: any) => ({
          '@type': 'Question',
          name: q.question || q.name || '',
          acceptedAnswer: {
            '@type': 'Answer',
            text: q.answer || q.text || ''
          }
        })) : []
      };
      
    case 'Organization':
      return {
        ...baseSchema,
        name: data.name || '',
        url: data.url || undefined,
        logo: data.logo || undefined,
        description: data.description || undefined,
        contactPoint: data.telephone || data.contactType ? {
          '@type': 'ContactPoint',
          telephone: data.telephone || undefined,
          contactType: data.contactType || 'customer service'
        } : undefined,
        sameAs: Array.isArray(data.socialProfiles) ? data.socialProfiles : undefined
      };

    case 'Recipe':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || undefined,
        image: data.image || undefined,
        recipeIngredient: Array.isArray(data.ingredients) ? data.ingredients : 
                          typeof data.ingredients === 'string' ? data.ingredients.split('\n').filter(Boolean) : undefined,
        recipeInstructions: Array.isArray(data.instructions) ? data.instructions.map((instruction: string) => ({
          '@type': 'HowToStep',
          text: instruction
        })) : typeof data.instructions === 'string' ? data.instructions.split('\n').filter(Boolean).map((instruction: string) => ({
          '@type': 'HowToStep',
          text: instruction
        })) : undefined,
        cookTime: data.cookTime || undefined,
        prepTime: data.prepTime || undefined,
        recipeYield: data.servings || undefined,
        nutrition: data.nutrition ? {
          '@type': 'NutritionInformation',
          calories: data.nutrition.calories || undefined
        } : undefined
      };

    case 'Review':
      return {
        ...baseSchema,
        itemReviewed: {
          '@type': 'Thing',
          name: data.itemReviewed || ''
        },
        reviewRating: {
          '@type': 'Rating',
          ratingValue: data.reviewRating || data.rating || '',
          bestRating: data.bestRating || '5'
        },
        author: {
          '@type': 'Person',
          name: data.author || ''
        },
        reviewBody: data.reviewBody || data.body || undefined,
        datePublished: data.datePublished || undefined
      };

    case 'Course':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || '',
        provider: {
          '@type': 'Organization',
          name: data.provider || ''
        },
        courseCode: data.courseCode || undefined,
        instructor: data.instructor ? {
          '@type': 'Person',
          name: data.instructor
        } : undefined,
        timeRequired: data.duration || undefined,
        url: data.url || undefined
      };

    case 'JobPosting':
      return {
        ...baseSchema,
        title: data.title || '',
        description: data.description || '',
        hiringOrganization: {
          '@type': 'Organization',
          name: data.hiringOrganization || ''
        },
        jobLocation: data.location ? {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: data.location
          }
        } : undefined,
        baseSalary: data.salary ? {
          '@type': 'MonetaryAmount',
          currency: 'USD',
          value: {
            '@type': 'QuantitativeValue',
            value: data.salary
          }
        } : undefined,
        employmentType: data.employmentType || undefined,
        datePosted: data.datePosted || undefined
      };

    case 'WebSite':
      return {
        ...baseSchema,
        name: data.name || '',
        url: data.url || '',
        description: data.description || undefined,
        publisher: data.publisher ? {
          '@type': 'Organization',
          name: data.publisher
        } : undefined,
        potentialAction: data.searchUrl ? {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: data.searchUrl
          },
          'query-input': 'required name=search_term_string'
        } : undefined
      };

    case 'VideoObject':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || '',
        contentUrl: data.contentUrl || '',
        duration: data.duration || undefined,
        uploadDate: data.uploadDate || undefined,
        thumbnailUrl: data.thumbnail || undefined,
        embedUrl: data.embedUrl || undefined
      };

    case 'ImageObject':
      return {
        ...baseSchema,
        contentUrl: data.contentUrl || '',
        name: data.name || undefined,
        description: data.description || undefined,
        width: data.width || undefined,
        height: data.height || undefined,
        encodingFormat: data.encodingFormat || undefined
      };

    case 'SoftwareApplication':
      return {
        ...baseSchema,
        name: data.name || '',
        operatingSystem: data.operatingSystem || '',
        description: data.description || undefined,
        softwareVersion: data.version || undefined,
        downloadUrl: data.downloadUrl || undefined,
        offers: data.price ? {
          '@type': 'Offer',
          price: data.price,
          priceCurrency: data.currency || 'USD'
        } : undefined
      };

    case 'Book':
      return {
        ...baseSchema,
        name: data.name || '',
        author: {
          '@type': 'Person',
          name: data.author || ''
        },
        isbn: data.isbn || undefined,
        publisher: data.publisher ? {
          '@type': 'Organization',
          name: data.publisher
        } : undefined,
        datePublished: data.datePublished || undefined,
        description: data.description || undefined
      };

    case 'Movie':
      return {
        ...baseSchema,
        name: data.name || '',
        director: data.director ? {
          '@type': 'Person',
          name: data.director
        } : undefined,
        actor: data.actor ? (Array.isArray(data.actor) ? data.actor.map((actor: string) => ({
          '@type': 'Person',
          name: actor
        })) : {
          '@type': 'Person',
          name: data.actor
        }) : undefined,
        datePublished: data.datePublished || undefined,
        description: data.description || undefined,
        duration: data.duration || undefined
      };

    case 'Restaurant':
      return {
        ...baseSchema,
        '@type': 'Restaurant',
        name: data.name || '',
        address: {
          '@type': 'PostalAddress',
          streetAddress: data.streetAddress || data.address?.streetAddress || '',
          addressLocality: data.addressLocality || data.city || data.address?.city || '',
          addressRegion: data.addressRegion || data.region || data.address?.region || '',
          postalCode: data.postalCode || data.address?.postalCode || '',
          addressCountry: data.addressCountry || data.country || data.address?.country || ''
        },
        telephone: data.telephone || undefined,
        openingHours: data.openingHours || undefined,
        hasMenu: data.menu || undefined,
        priceRange: data.priceRange || undefined,
        servesCuisine: data.cuisine || undefined
      };

    case 'Hotel':
      return {
        ...baseSchema,
        '@type': 'Hotel',
        name: data.name || '',
        address: {
          '@type': 'PostalAddress',
          streetAddress: data.streetAddress || data.address?.streetAddress || '',
          addressLocality: data.addressLocality || data.city || data.address?.city || '',
          addressRegion: data.addressRegion || data.region || data.address?.region || '',
          postalCode: data.postalCode || data.address?.postalCode || '',
          addressCountry: data.addressCountry || data.country || data.address?.country || ''
        },
        telephone: data.telephone || undefined,
        checkinTime: data.checkinTime || undefined,
        checkoutTime: data.checkoutTime || undefined,
        amenityFeature: data.amenityFeature || undefined
      };

    case 'RealEstateProperty':
      return {
        ...baseSchema,
        name: data.name || '',
        address: {
          '@type': 'PostalAddress',
          streetAddress: data.streetAddress || data.address?.streetAddress || '',
          addressLocality: data.addressLocality || data.city || data.address?.city || '',
          addressRegion: data.addressRegion || data.region || data.address?.region || '',
          postalCode: data.postalCode || data.address?.postalCode || '',
          addressCountry: data.addressCountry || data.country || data.address?.country || ''
        },
        offers: data.price ? {
          '@type': 'Offer',
          price: data.price,
          priceCurrency: data.currency || 'USD'
        } : undefined,
        numberOfRooms: data.numberOfRooms || undefined,
        floorSize: data.floorSize || undefined,
        additionalProperty: data.propertyType ? {
          '@type': 'PropertyValue',
          name: 'propertyType',
          value: data.propertyType
        } : undefined
      };

    case 'Service':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || '',
        provider: data.provider ? {
          '@type': 'Organization',
          name: data.provider
        } : undefined,
        areaServed: data.areaServed || undefined,
        offers: data.price ? {
          '@type': 'Offer',
          price: data.price,
          priceCurrency: data.currency || 'USD'
        } : undefined,
        url: data.url || undefined
      };
      
    default:
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || undefined
      };
  }
}

/**
 * Clean schema object by removing undefined values
 */
function cleanSchemaObject(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(cleanSchemaObject).filter(item => item !== undefined);
  } else if (obj !== null && typeof obj === 'object') {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(obj)) {
      const cleanedValue = cleanSchemaObject(value);
      if (cleanedValue !== undefined && cleanedValue !== '' && 
          !(Array.isArray(cleanedValue) && cleanedValue.length === 0) &&
          !(typeof cleanedValue === 'object' && Object.keys(cleanedValue).length === 0)) {
        cleaned[key] = cleanedValue;
      }
    }
    return Object.keys(cleaned).length > 0 ? cleaned : undefined;
  }
  return obj === '' ? undefined : obj;
}

/**
 * Get schema type information
 */
export async function GET() {
  return successResponse({
    supportedTypes: SCHEMA_TYPES,
    configurations: SCHEMA_CONFIGS
  });
}

/**
 * Handle unsupported methods
 */
export async function PUT() {
  return errors.methodNotAllowed('Use POST method instead');
}

export async function DELETE() {
  return errors.methodNotAllowed('Use POST method instead');
}

export async function PATCH() {
  return errors.methodNotAllowed('Use POST method instead');
}