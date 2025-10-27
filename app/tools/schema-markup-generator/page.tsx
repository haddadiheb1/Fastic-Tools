"use client";

import { Code } from "lucide-react";
import { useState } from "react";
import ToolLayout from "@/app/components/ToolLayout";

type SchemaType = "Article" | "Product" | "LocalBusiness";

interface SchemaFields {
  [key: string]: string;
}

export default function SchemaMarkupGenerator() {
  const [schemaType, setSchemaType] = useState<SchemaType>("Article");
  const [fields, setFields] = useState<SchemaFields>({
    // Article default fields
    headline: "",
    description: "",
    author: "",
    publishDate: "",
    publisher: "",
    url: "",
  });
  const [jsonOutput, setJsonOutput] = useState("");
  const [copied, setCopied] = useState(false);

  // Define schema fields based on type
  const schemaFields: Record<SchemaType, { label: string; key: string; placeholder: string }[]> = {
    Article: [
      { label: "Headline", key: "headline", placeholder: "Article headline" },
      { label: "Description", key: "description", placeholder: "Brief description of the article" },
      { label: "Author Name", key: "author", placeholder: "Author's full name" },
      { label: "Publish Date", key: "publishDate", placeholder: "YYYY-MM-DD" },
      { label: "Publisher Name", key: "publisher", placeholder: "Organization name" },
      { label: "URL", key: "url", placeholder: "https://example.com/article" },
    ],
    Product: [
      { label: "Product Name", key: "name", placeholder: "Product name" },
      { label: "Description", key: "description", placeholder: "Product description" },
      { label: "Brand", key: "brand", placeholder: "Brand name" },
      { label: "Price", key: "price", placeholder: "19.99" },
      { label: "Currency", key: "currency", placeholder: "USD" },
      { label: "SKU", key: "sku", placeholder: "Product SKU" },
      { label: "Availability", key: "availability", placeholder: "InStock, OutOfStock, etc." },
      { label: "URL", key: "url", placeholder: "https://example.com/product" },
      { label: "Image URL", key: "image", placeholder: "https://example.com/product-image.jpg" },
    ],
    LocalBusiness: [
      { label: "Business Name", key: "name", placeholder: "Business name" },
      { label: "Description", key: "description", placeholder: "Business description" },
      { label: "Street Address", key: "streetAddress", placeholder: "123 Main St" },
      { label: "City", key: "addressLocality", placeholder: "City" },
      { label: "State/Region", key: "addressRegion", placeholder: "State/Province" },
      { label: "Postal Code", key: "postalCode", placeholder: "12345" },
      { label: "Country", key: "addressCountry", placeholder: "Country" },
      { label: "Phone", key: "telephone", placeholder: "+1-123-456-7890" },
      { label: "Website", key: "url", placeholder: "https://example.com" },
    ],
  };

  // Handle schema type change
  const handleSchemaTypeChange = (type: SchemaType) => {
    setSchemaType(type);
    
    // Reset fields based on new schema type
    const newFields: SchemaFields = {};
    schemaFields[type].forEach(field => {
      newFields[field.key] = "";
    });
    
    setFields(newFields);
    setJsonOutput("");
  };

  // Handle field change
  const handleFieldChange = (key: string, value: string) => {
    setFields(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Generate JSON-LD
  const generateJsonLd = () => {
    let schema: any = {
      "@context": "https://schema.org",
    };

    switch (schemaType) {
      case "Article":
        schema["@type"] = "Article";
        schema.headline = fields.headline;
        schema.description = fields.description;
        schema.author = {
          "@type": "Person",
          "name": fields.author
        };
        if (fields.publishDate) {
          schema.datePublished = fields.publishDate;
        }
        if (fields.publisher) {
          schema.publisher = {
            "@type": "Organization",
            "name": fields.publisher
          };
        }
        if (fields.url) {
          schema.url = fields.url;
        }
        break;

      case "Product":
        schema["@type"] = "Product";
        schema.name = fields.name;
        schema.description = fields.description;
        if (fields.brand) {
          schema.brand = {
            "@type": "Brand",
            "name": fields.brand
          };
        }
        if (fields.price && fields.currency) {
          schema.offers = {
            "@type": "Offer",
            "price": fields.price,
            "priceCurrency": fields.currency,
            "availability": fields.availability ? `https://schema.org/${fields.availability}` : undefined,
            "sku": fields.sku || undefined
          };
        }
        if (fields.url) {
          schema.url = fields.url;
        }
        if (fields.image) {
          schema.image = fields.image;
        }
        break;

      case "LocalBusiness":
        schema["@type"] = "LocalBusiness";
        schema.name = fields.name;
        schema.description = fields.description;
        schema.address = {
          "@type": "PostalAddress",
          "streetAddress": fields.streetAddress,
          "addressLocality": fields.addressLocality,
          "addressRegion": fields.addressRegion,
          "postalCode": fields.postalCode,
          "addressCountry": fields.addressCountry
        };
        if (fields.telephone) {
          schema.telephone = fields.telephone;
        }
        if (fields.url) {
          schema.url = fields.url;
        }
        break;
    }

    // Clean up undefined values
    const cleanSchema = JSON.parse(JSON.stringify(schema));
    setJsonOutput(JSON.stringify(cleanSchema, null, 2));
  };

  // Copy to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(`<script type="application/ld+json">\n${jsonOutput}\n</script>`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Schema Markup Generator"
      description="Create structured data markup for better search engine visibility"
      icon={Code}
      gradient="from-purple-500 to-indigo-500"
    >
      <div className="space-y-6">
        {/* Schema Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Schema Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(["Article", "Product", "LocalBusiness"] as SchemaType[]).map((type) => (
              <button
                key={type}
                onClick={() => handleSchemaTypeChange(type)}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  schemaType === type
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Schema Fields */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">{schemaType} Properties</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schemaFields[schemaType].map((field) => (
              <div key={field.key}>
                <label htmlFor={field.key} className="block text-sm font-medium text-gray-700 mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  id={field.key}
                  value={fields[field.key] || ""}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  placeholder={field.placeholder}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex justify-center">
          <button
            onClick={generateJsonLd}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Generate Schema Markup
          </button>
        </div>

        {/* JSON-LD Output */}
        {jsonOutput && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">JSON-LD Output</h3>
              <button
                onClick={copyToClipboard}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <div className="bg-gray-800 rounded-md p-4 overflow-x-auto">
              <pre className="text-gray-200 text-sm whitespace-pre-wrap">
                {`<script type="application/ld+json">\n${jsonOutput}\n</script>`}
              </pre>
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Schema Markup Tips</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Use schema markup to help search engines understand your content</li>
            <li>Implement the most specific schema type that applies to your content</li>
            <li>Include all required properties for each schema type</li>
            <li>Test your markup with Google's Rich Results Test tool</li>
            <li>Place the JSON-LD script in the head section of your HTML</li>
            <li>Keep your structured data up to date with your content</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}