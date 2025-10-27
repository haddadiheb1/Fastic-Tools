import { NextRequest } from 'next/server';
import { errors } from '../utils/error-handler';
import { successResponse } from '../utils/response';
import { isNonEmptyString, isOneOf } from '../utils/validation';
import { logger } from '../utils/logger';

// Supported schema types
const SCHEMA_TYPES = ['LocalBusiness', 'Product', 'Article', 'Event', 'FAQ', 'Organization'];

/**
 * Schema Markup Generator API endpoint
 * Generates JSON-LD schema markup based on provided data
 */
export async function POST(request: NextRequest) {
  try {
    logger.info('Schema Markup Generator API request received');
    
    // Parse request body
    const body = await request.json();
    const { schemaType, data } = body;
    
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
    
    // Generate schema based on type
    const schema = generateSchema(schemaType, data);
    
    logger.info('Schema Markup Generator API request successful');
    return successResponse({
      schema,
      scriptTag: `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`
    });
  } catch (error) {
    logger.error('Schema Markup Generator API error', error);
    return errors.serverError('Failed to generate schema markup');
  }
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
    case 'LocalBusiness':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || '',
        address: {
          '@type': 'PostalAddress',
          streetAddress: data.streetAddress || '',
          addressLocality: data.city || '',
          addressRegion: data.region || '',
          postalCode: data.postalCode || '',
          addressCountry: data.country || ''
        },
        telephone: data.telephone || '',
        openingHours: data.openingHours || '',
        url: data.url || ''
      };
      
    case 'Product':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || '',
        image: data.image || '',
        brand: {
          '@type': 'Brand',
          name: data.brand || ''
        },
        offers: {
          '@type': 'Offer',
          price: data.price || '',
          priceCurrency: data.currency || 'USD',
          availability: data.availability || 'https://schema.org/InStock'
        }
      };
      
    case 'Article':
      return {
        ...baseSchema,
        headline: data.headline || '',
        description: data.description || '',
        image: data.image || '',
        datePublished: data.datePublished || new Date().toISOString(),
        dateModified: data.dateModified || new Date().toISOString(),
        author: {
          '@type': 'Person',
          name: data.author || ''
        },
        publisher: {
          '@type': 'Organization',
          name: data.publisher || '',
          logo: {
            '@type': 'ImageObject',
            url: data.publisherLogo || ''
          }
        }
      };
      
    case 'Event':
      return {
        ...baseSchema,
        name: data.name || '',
        description: data.description || '',
        startDate: data.startDate || '',
        endDate: data.endDate || '',
        location: {
          '@type': 'Place',
          name: data.locationName || '',
          address: {
            '@type': 'PostalAddress',
            streetAddress: data.streetAddress || '',
            addressLocality: data.city || '',
            addressRegion: data.region || '',
            postalCode: data.postalCode || '',
            addressCountry: data.country || ''
          }
        }
      };
      
    case 'FAQ':
      return {
        ...baseSchema,
        '@type': 'FAQPage',
        mainEntity: Array.isArray(data.questions) ? data.questions.map((q: any) => ({
          '@type': 'Question',
          name: q.question || '',
          acceptedAnswer: {
            '@type': 'Answer',
            text: q.answer || ''
          }
        })) : []
      };
      
    case 'Organization':
      return {
        ...baseSchema,
        name: data.name || '',
        url: data.url || '',
        logo: data.logo || '',
        description: data.description || '',
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: data.telephone || '',
          contactType: data.contactType || 'customer service'
        },
        sameAs: Array.isArray(data.socialProfiles) ? data.socialProfiles : []
      };
      
    default:
      return baseSchema;
  }
}

/**
 * Handle unsupported methods
 */
export async function GET() {
  return errors.methodNotAllowed('Use POST method instead');
}

export async function PUT() {
  return errors.methodNotAllowed('Use POST method instead');
}

export async function DELETE() {
  return errors.methodNotAllowed('Use POST method instead');
}

export async function PATCH() {
  return errors.methodNotAllowed('Use POST method instead');
}