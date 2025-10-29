'use client';

import { useState } from 'react';
import { Copy, Code, Sparkles, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import ToolLayout from '../../components/ToolLayout';

// Schema type configurations from backend
const SCHEMA_TYPES = [
  'Article', 'Product', 'LocalBusiness', 'Event', 'FAQ', 'Organization',
  'Recipe', 'Review', 'Course', 'JobPosting', 'WebSite', 'BreadcrumbList',
  'VideoObject', 'ImageObject', 'SoftwareApplication', 'Book', 'Movie',
  'Restaurant', 'Hotel', 'RealEstateProperty', 'Service'
];

const SCHEMA_DESCRIPTIONS = {
  Article: 'News articles, blog posts, and editorial content',
  Product: 'Physical or digital products for sale',
  LocalBusiness: 'Local businesses with physical locations',
  Event: 'Events, conferences, concerts, and gatherings',
  FAQ: 'Frequently Asked Questions pages',
  Organization: 'Companies, non-profits, and other organizations',
  Recipe: 'Cooking recipes and food preparation instructions',
  Review: 'Product, service, or business reviews',
  Course: 'Educational courses and training programs',
  JobPosting: 'Job listings and employment opportunities',
  WebSite: 'Website and web application information',
  BreadcrumbList: 'Navigation breadcrumb trails',
  VideoObject: 'Video content and media files',
  ImageObject: 'Images and visual content',
  SoftwareApplication: 'Software applications and mobile apps',
  Book: 'Books and written publications',
  Movie: 'Movies and film content',
  Restaurant: 'Restaurants and dining establishments',
  Hotel: 'Hotels and accommodation services',
  RealEstateProperty: 'Real estate listings and properties',
  Service: 'Professional services and offerings'
};

interface SchemaField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'array' | 'url' | 'date' | 'number';
  required?: boolean;
  placeholder?: string;
  description?: string;
}

const SCHEMA_FIELDS: Record<string, SchemaField[]> = {
  Article: [
    { name: 'headline', label: 'Headline', type: 'text', required: true, placeholder: 'Article title' },
    { name: 'description', label: 'Description', type: 'textarea', required: true, placeholder: 'Brief description of the article' },
    { name: 'author', label: 'Author', type: 'text', required: true, placeholder: 'Author name' },
    { name: 'datePublished', label: 'Published Date', type: 'date', placeholder: '2024-01-01' },
    { name: 'publisher', label: 'Publisher', type: 'text', placeholder: 'Publication name' },
    { name: 'image', label: 'Image URL', type: 'url', placeholder: 'https://example.com/image.jpg' },
    { name: 'url', label: 'Article URL', type: 'url', placeholder: 'https://example.com/article' }
  ],
  Product: [
    { name: 'name', label: 'Product Name', type: 'text', required: true, placeholder: 'Product title' },
    { name: 'description', label: 'Description', type: 'textarea', required: true, placeholder: 'Product description' },
    { name: 'brand', label: 'Brand', type: 'text', placeholder: 'Brand name' },
    { name: 'price', label: 'Price', type: 'number', placeholder: '99.99' },
    { name: 'currency', label: 'Currency', type: 'text', placeholder: 'USD' },
    { name: 'availability', label: 'Availability', type: 'text', placeholder: 'InStock' },
    { name: 'sku', label: 'SKU', type: 'text', placeholder: 'Product SKU' },
    { name: 'image', label: 'Image URL', type: 'url', placeholder: 'https://example.com/product.jpg' },
    { name: 'url', label: 'Product URL', type: 'url', placeholder: 'https://example.com/product' }
  ],
  LocalBusiness: [
    { name: 'name', label: 'Business Name', type: 'text', required: true, placeholder: 'Business name' },
    { name: 'streetAddress', label: 'Street Address', type: 'text', required: true, placeholder: '123 Main St' },
    { name: 'city', label: 'City', type: 'text', required: true, placeholder: 'City name' },
    { name: 'region', label: 'State/Region', type: 'text', placeholder: 'State or region' },
    { name: 'postalCode', label: 'Postal Code', type: 'text', placeholder: '12345' },
    { name: 'country', label: 'Country', type: 'text', placeholder: 'Country name' },
    { name: 'telephone', label: 'Phone Number', type: 'text', placeholder: '+1-555-123-4567' },
    { name: 'openingHours', label: 'Opening Hours', type: 'text', placeholder: 'Mo-Fr 09:00-17:00' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Business description' },
    { name: 'url', label: 'Website URL', type: 'url', placeholder: 'https://example.com' }
  ],
  Event: [
    { name: 'name', label: 'Event Name', type: 'text', required: true, placeholder: 'Event title' },
    { name: 'startDate', label: 'Start Date', type: 'date', required: true, placeholder: '2024-01-01T10:00' },
    { name: 'endDate', label: 'End Date', type: 'date', placeholder: '2024-01-01T18:00' },
    { name: 'locationName', label: 'Location Name', type: 'text', placeholder: 'Venue name' },
    { name: 'streetAddress', label: 'Street Address', type: 'text', placeholder: '123 Event St' },
    { name: 'city', label: 'City', type: 'text', placeholder: 'City name' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Event description' },
    { name: 'organizer', label: 'Organizer', type: 'text', placeholder: 'Organization name' },
    { name: 'url', label: 'Event URL', type: 'url', placeholder: 'https://example.com/event' }
  ],
  FAQ: [
    { name: 'name', label: 'FAQ Page Title', type: 'text', placeholder: 'Frequently Asked Questions' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'FAQ page description' },
    { name: 'questions', label: 'Questions & Answers', type: 'array', required: true, description: 'Add question and answer pairs' }
  ],
  Organization: [
    { name: 'name', label: 'Organization Name', type: 'text', required: true, placeholder: 'Organization name' },
    { name: 'url', label: 'Website URL', type: 'url', placeholder: 'https://example.com' },
    { name: 'logo', label: 'Logo URL', type: 'url', placeholder: 'https://example.com/logo.png' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Organization description' },
    { name: 'telephone', label: 'Phone Number', type: 'text', placeholder: '+1-555-123-4567' },
    { name: 'contactType', label: 'Contact Type', type: 'text', placeholder: 'customer service' }
  ],
  Recipe: [
    { name: 'name', label: 'Recipe Name', type: 'text', required: true, placeholder: 'Recipe title' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Recipe description' },
    { name: 'ingredients', label: 'Ingredients', type: 'array', required: true, description: 'List of ingredients' },
    { name: 'instructions', label: 'Instructions', type: 'array', required: true, description: 'Cooking steps' },
    { name: 'cookTime', label: 'Cook Time', type: 'text', placeholder: 'PT30M' },
    { name: 'prepTime', label: 'Prep Time', type: 'text', placeholder: 'PT15M' },
    { name: 'servings', label: 'Servings', type: 'number', placeholder: '4' },
    { name: 'image', label: 'Image URL', type: 'url', placeholder: 'https://example.com/recipe.jpg' }
  ],
  Review: [
    { name: 'itemReviewed', label: 'Item Reviewed', type: 'text', required: true, placeholder: 'Product or service name' },
    { name: 'reviewRating', label: 'Rating', type: 'number', required: true, placeholder: '5' },
    { name: 'author', label: 'Reviewer Name', type: 'text', required: true, placeholder: 'Reviewer name' },
    { name: 'reviewBody', label: 'Review Text', type: 'textarea', placeholder: 'Review content' },
    { name: 'datePublished', label: 'Review Date', type: 'date', placeholder: '2024-01-01' },
    { name: 'bestRating', label: 'Best Rating', type: 'number', placeholder: '5' }
  ],
  Course: [
    { name: 'name', label: 'Course Name', type: 'text', required: true, placeholder: 'Course title' },
    { name: 'description', label: 'Description', type: 'textarea', required: true, placeholder: 'Course description' },
    { name: 'provider', label: 'Provider', type: 'text', required: true, placeholder: 'Educational institution' },
    { name: 'courseCode', label: 'Course Code', type: 'text', placeholder: 'CS101' },
    { name: 'instructor', label: 'Instructor', type: 'text', placeholder: 'Instructor name' },
    { name: 'duration', label: 'Duration', type: 'text', placeholder: 'P3M' },
    { name: 'url', label: 'Course URL', type: 'url', placeholder: 'https://example.com/course' }
  ],
  JobPosting: [
    { name: 'title', label: 'Job Title', type: 'text', required: true, placeholder: 'Job position' },
    { name: 'description', label: 'Job Description', type: 'textarea', required: true, placeholder: 'Job responsibilities and requirements' },
    { name: 'hiringOrganization', label: 'Company', type: 'text', required: true, placeholder: 'Company name' },
    { name: 'location', label: 'Location', type: 'text', placeholder: 'City, State' },
    { name: 'salary', label: 'Salary', type: 'number', placeholder: '50000' },
    { name: 'employmentType', label: 'Employment Type', type: 'text', placeholder: 'FULL_TIME' },
    { name: 'datePosted', label: 'Date Posted', type: 'date', placeholder: '2024-01-01' }
  ],
  WebSite: [
    { name: 'name', label: 'Website Name', type: 'text', required: true, placeholder: 'Website title' },
    { name: 'url', label: 'Website URL', type: 'url', required: true, placeholder: 'https://example.com' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Website description' },
    { name: 'publisher', label: 'Publisher', type: 'text', placeholder: 'Organization name' },
    { name: 'searchUrl', label: 'Search URL Template', type: 'url', placeholder: 'https://example.com/search?q={search_term_string}' }
  ],
  VideoObject: [
    { name: 'name', label: 'Video Title', type: 'text', required: true, placeholder: 'Video title' },
    { name: 'description', label: 'Description', type: 'textarea', required: true, placeholder: 'Video description' },
    { name: 'contentUrl', label: 'Video URL', type: 'url', required: true, placeholder: 'https://example.com/video.mp4' },
    { name: 'duration', label: 'Duration', type: 'text', placeholder: 'PT5M30S' },
    { name: 'uploadDate', label: 'Upload Date', type: 'date', placeholder: '2024-01-01' },
    { name: 'thumbnail', label: 'Thumbnail URL', type: 'url', placeholder: 'https://example.com/thumb.jpg' },
    { name: 'embedUrl', label: 'Embed URL', type: 'url', placeholder: 'https://example.com/embed/video' }
  ],
  ImageObject: [
    { name: 'contentUrl', label: 'Image URL', type: 'url', required: true, placeholder: 'https://example.com/image.jpg' },
    { name: 'name', label: 'Image Name', type: 'text', placeholder: 'Image title' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Image description' },
    { name: 'width', label: 'Width', type: 'number', placeholder: '1920' },
    { name: 'height', label: 'Height', type: 'number', placeholder: '1080' },
    { name: 'encodingFormat', label: 'Format', type: 'text', placeholder: 'image/jpeg' }
  ],
  SoftwareApplication: [
    { name: 'name', label: 'App Name', type: 'text', required: true, placeholder: 'Application name' },
    { name: 'operatingSystem', label: 'Operating System', type: 'text', required: true, placeholder: 'Windows, macOS, iOS, Android' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'App description' },
    { name: 'version', label: 'Version', type: 'text', placeholder: '1.0.0' },
    { name: 'downloadUrl', label: 'Download URL', type: 'url', placeholder: 'https://example.com/download' },
    { name: 'price', label: 'Price', type: 'number', placeholder: '9.99' },
    { name: 'currency', label: 'Currency', type: 'text', placeholder: 'USD' }
  ],
  Book: [
    { name: 'name', label: 'Book Title', type: 'text', required: true, placeholder: 'Book title' },
    { name: 'author', label: 'Author', type: 'text', required: true, placeholder: 'Author name' },
    { name: 'isbn', label: 'ISBN', type: 'text', placeholder: '978-0123456789' },
    { name: 'publisher', label: 'Publisher', type: 'text', placeholder: 'Publisher name' },
    { name: 'datePublished', label: 'Publication Date', type: 'date', placeholder: '2024-01-01' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Book description' }
  ],
  Movie: [
    { name: 'name', label: 'Movie Title', type: 'text', required: true, placeholder: 'Movie title' },
    { name: 'director', label: 'Director', type: 'text', placeholder: 'Director name' },
    { name: 'actor', label: 'Actors', type: 'text', placeholder: 'Main actors (comma-separated)' },
    { name: 'datePublished', label: 'Release Date', type: 'date', placeholder: '2024-01-01' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Movie description' },
    { name: 'duration', label: 'Duration', type: 'text', placeholder: 'PT2H30M' }
  ],
  Restaurant: [
    { name: 'name', label: 'Restaurant Name', type: 'text', required: true, placeholder: 'Restaurant name' },
    { name: 'streetAddress', label: 'Street Address', type: 'text', required: true, placeholder: '123 Main St' },
    { name: 'city', label: 'City', type: 'text', required: true, placeholder: 'City name' },
    { name: 'region', label: 'State/Region', type: 'text', placeholder: 'State or region' },
    { name: 'postalCode', label: 'Postal Code', type: 'text', placeholder: '12345' },
    { name: 'country', label: 'Country', type: 'text', placeholder: 'Country name' },
    { name: 'telephone', label: 'Phone Number', type: 'text', placeholder: '+1-555-123-4567' },
    { name: 'openingHours', label: 'Opening Hours', type: 'text', placeholder: 'Mo-Su 11:00-22:00' },
    { name: 'cuisine', label: 'Cuisine Type', type: 'text', placeholder: 'Italian, Mexican, etc.' },
    { name: 'priceRange', label: 'Price Range', type: 'text', placeholder: '$$' }
  ],
  Hotel: [
    { name: 'name', label: 'Hotel Name', type: 'text', required: true, placeholder: 'Hotel name' },
    { name: 'streetAddress', label: 'Street Address', type: 'text', required: true, placeholder: '123 Hotel St' },
    { name: 'city', label: 'City', type: 'text', required: true, placeholder: 'City name' },
    { name: 'region', label: 'State/Region', type: 'text', placeholder: 'State or region' },
    { name: 'postalCode', label: 'Postal Code', type: 'text', placeholder: '12345' },
    { name: 'country', label: 'Country', type: 'text', placeholder: 'Country name' },
    { name: 'telephone', label: 'Phone Number', type: 'text', placeholder: '+1-555-123-4567' },
    { name: 'checkinTime', label: 'Check-in Time', type: 'text', placeholder: '15:00' },
    { name: 'checkoutTime', label: 'Check-out Time', type: 'text', placeholder: '11:00' }
  ],
  RealEstateProperty: [
    { name: 'name', label: 'Property Name', type: 'text', required: true, placeholder: 'Property title' },
    { name: 'streetAddress', label: 'Street Address', type: 'text', required: true, placeholder: '123 Property St' },
    { name: 'city', label: 'City', type: 'text', required: true, placeholder: 'City name' },
    { name: 'region', label: 'State/Region', type: 'text', placeholder: 'State or region' },
    { name: 'postalCode', label: 'Postal Code', type: 'text', placeholder: '12345' },
    { name: 'country', label: 'Country', type: 'text', placeholder: 'Country name' },
    { name: 'price', label: 'Price', type: 'number', placeholder: '500000' },
    { name: 'currency', label: 'Currency', type: 'text', placeholder: 'USD' },
    { name: 'numberOfRooms', label: 'Number of Rooms', type: 'number', placeholder: '3' },
    { name: 'floorSize', label: 'Floor Size', type: 'text', placeholder: '1500 sq ft' },
    { name: 'propertyType', label: 'Property Type', type: 'text', placeholder: 'House, Apartment, etc.' }
  ],
  Service: [
    { name: 'name', label: 'Service Name', type: 'text', required: true, placeholder: 'Service title' },
    { name: 'description', label: 'Description', type: 'textarea', required: true, placeholder: 'Service description' },
    { name: 'provider', label: 'Provider', type: 'text', placeholder: 'Service provider name' },
    { name: 'areaServed', label: 'Area Served', type: 'text', placeholder: 'Geographic area' },
    { name: 'price', label: 'Price', type: 'number', placeholder: '99.99' },
    { name: 'currency', label: 'Currency', type: 'text', placeholder: 'USD' },
    { name: 'url', label: 'Service URL', type: 'url', placeholder: 'https://example.com/service' }
  ]
};

export default function SchemaMarkupGenerator() {
  const [schemaType, setSchemaType] = useState('Article');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [useAI, setUseAI] = useState(true);
  const [customPrompt, setCustomPrompt] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSchemaTypeChange = (type: string) => {
    setSchemaType(type);
    setFormData({});
    setResult(null);
    setError('');
  };

  const handleInputChange = (fieldName: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleArrayInputChange = (fieldName: string, index: number, key: string, value: string) => {
    setFormData(prev => {
      const currentArray = prev[fieldName] || [];
      const newArray = [...currentArray];
      if (!newArray[index]) {
        newArray[index] = {};
      }
      newArray[index][key] = value;
      return {
        ...prev,
        [fieldName]: newArray
      };
    });
  };

  const addArrayItem = (fieldName: string) => {
    setFormData(prev => {
      const currentArray = prev[fieldName] || [];
      return {
        ...prev,
        [fieldName]: [...currentArray, fieldName === 'questions' ? { question: '', answer: '' } : '']
      };
    });
  };

  const removeArrayItem = (fieldName: string, index: number) => {
    setFormData(prev => {
      const currentArray = prev[fieldName] || [];
      const newArray = currentArray.filter((_: any, i: number) => i !== index);
      return {
        ...prev,
        [fieldName]: newArray
      };
    });
  };

  const generateSchema = async () => {
    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/schema-markup-generator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          schemaType,
          data: formData,
          useAI,
          customPrompt: customPrompt.trim() || undefined
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate schema markup');
      }

      setResult(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const renderField = (field: SchemaField) => {
    const value = formData[field.name] || '';

    if (field.type === 'array') {
      const arrayValue = formData[field.name] || [];
      
      if (field.name === 'questions') {
        return (
          <div key={field.name} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            {field.description && (
              <p className="text-xs text-gray-500">{field.description}</p>
            )}
            {arrayValue.map((item: any, index: number) => (
              <div key={index} className="border rounded-lg p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Question {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeArrayItem(field.name, index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Question"
                  value={item.question || ''}
                  onChange={(e) => handleArrayInputChange(field.name, index, 'question', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <textarea
                  placeholder="Answer"
                  value={item.answer || ''}
                  onChange={(e) => handleArrayInputChange(field.name, index, 'answer', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem(field.name)}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Add Question
            </button>
          </div>
        );
      } else {
        return (
          <div key={field.name} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            {field.description && (
              <p className="text-xs text-gray-500">{field.description}</p>
            )}
            {arrayValue.map((item: string, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const newArray = [...arrayValue];
                    newArray[index] = e.target.value;
                    handleInputChange(field.name, newArray);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={field.placeholder}
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem(field.name, index)}
                  className="px-3 py-2 text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem(field.name)}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Add Item
            </button>
          </div>
        );
      }
    }

    return (
      <div key={field.name}>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {field.label} {field.required && <span className="text-red-500">*</span>}
        </label>
        {field.description && (
          <p className="text-xs text-gray-500 mb-2">{field.description}</p>
        )}
        {field.type === 'textarea' ? (
          <textarea
            value={value}
            onChange={(e) => handleInputChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
        ) : (
          <input
            type={field.type}
            value={value}
            onChange={(e) => handleInputChange(field.name, field.type === 'number' ? parseFloat(e.target.value) || '' : e.target.value)}
            placeholder={field.placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )}
      </div>
    );
  };

  const currentFields = SCHEMA_FIELDS[schemaType] || [];

  return (
    <ToolLayout
      title="Schema Markup Generator"
      description="Generate SEO-optimized JSON-LD structured data markup with AI enhancement for better search engine visibility"
      icon={Code}
      gradient="from-purple-500 to-indigo-500"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Schema Type Selection */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold mb-4">Select Schema Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {SCHEMA_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => handleSchemaTypeChange(type)}
                className={`p-3 text-left rounded-lg border transition-colors ${
                  schemaType === type
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="font-medium">{type}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {SCHEMA_DESCRIPTIONS[type as keyof typeof SCHEMA_DESCRIPTIONS]}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* AI Enhancement Options */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-purple-500" />
            <h2 className="text-xl font-semibold">AI Enhancement</h2>
          </div>
          
          <div className="space-y-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={useAI}
                onChange={(e) => setUseAI(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium">Enable AI-powered schema enhancement</span>
            </label>
            
            {useAI && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Instructions (Optional)
                </label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Add specific instructions for AI enhancement (e.g., 'Focus on local SEO', 'Include technical specifications', etc.)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
              </div>
            )}
          </div>
        </div>

        {/* Schema Data Form */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold mb-4">Schema Data</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {currentFields.map(renderField)}
          </div>
          
          <div className="mt-6">
            <button
              onClick={generateSchema}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-600 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Schema...
                </>
              ) : (
                <>
                  <Code className="h-4 w-4" />
                  Generate Schema Markup
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-red-800">Error</h3>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Schema Preview */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold">Generated Schema Markup</h2>
                  {result.aiEnhanced && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                      <Sparkles className="h-3 w-3" />
                      AI Enhanced
                    </span>
                  )}
                </div>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(result.schema, null, 2))}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-sm"
                >
                  {copied ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy JSON'}
                </button>
              </div>
              
              <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{JSON.stringify(result.schema, null, 2)}</code>
              </pre>
            </div>

            {/* HTML Script Tag */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">HTML Script Tag</h2>
                <button
                  onClick={() => copyToClipboard(result.scriptTag)}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-sm"
                >
                  {copied ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy HTML'}
                </button>
              </div>
              
              <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{result.scriptTag}</code>
              </pre>
            </div>

            {/* Metadata */}
            {result.metadata && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-800 mb-2">Generation Details</h3>
                <div className="text-sm text-blue-700 space-y-1">
                  <p>Schema Type: {result.schemaType}</p>
                  <p>AI Enhanced: {result.aiEnhanced ? 'Yes' : 'No'}</p>
                  {result.metadata.originalFields && (
                    <p>Original Fields: {result.metadata.originalFields}</p>
                  )}
                  {result.metadata.enhancedFields && (
                    <p>AI Enhanced Fields: {result.metadata.enhancedFields}</p>
                  )}
                  {result.metadata.totalFields && (
                    <p>Total Fields: {result.metadata.totalFields}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Schema Markup Tips */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
          <h2 className="text-xl font-semibold text-blue-900 mb-4">Schema Markup Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <h3 className="font-medium mb-2">Implementation</h3>
              <ul className="space-y-1">
                <li>• Add the script tag to your HTML &lt;head&gt; section</li>
                <li>• Test your markup with Google's Rich Results Test</li>
                <li>• Validate using Schema.org validator</li>
                <li>• Monitor performance in Google Search Console</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium mb-2">Best Practices</h3>
              <ul className="space-y-1">
                <li>• Use accurate and up-to-date information</li>
                <li>• Include all required properties for your schema type</li>
                <li>• Add optional properties when relevant</li>
                <li>• Keep markup consistent across similar pages</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}