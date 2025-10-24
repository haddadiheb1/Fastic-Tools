"use client";

import { useState } from "react";
import { Code, Copy, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

type SchemaType = "organization" | "article" | "local-business" | "product";

interface OrganizationData {
  name: string;
  url: string;
  logo?: string;
  description?: string;
  contact_type?: string;
  telephone?: string;
  email?: string;
}

interface ArticleData {
  headline: string;
  author: string;
  date_published: string;
  date_modified?: string;
  description?: string;
  image?: string;
  publisher_name?: string;
  publisher_logo?: string;
}

interface LocalBusinessData {
  name: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  telephone: string;
  url?: string;
  opening_hours?: string;
  price_range?: string;
}

interface ProductData {
  name: string;
  description: string;
  brand: string;
  price: string;
  currency: string;
  availability: string;
  image?: string;
  rating_value?: number;
  review_count?: number;
}

interface SchemaResponse {
  schema_type: string;
  json_ld: string;
  html_script: string;
}

export default function SchemaMarkupGenerator() {
  const [schemaType, setSchemaType] = useState<SchemaType>("organization");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SchemaResponse | null>(null);
  const [copied, setCopied] = useState(false);

  // Form data states
  const [organizationData, setOrganizationData] = useState<OrganizationData>({
    name: "",
    url: "",
    logo: "",
    description: "",
    contact_type: "",
    telephone: "",
    email: ""
  });

  const [articleData, setArticleData] = useState<ArticleData>({
    headline: "",
    author: "",
    date_published: "",
    date_modified: "",
    description: "",
    image: "",
    publisher_name: "",
    publisher_logo: ""
  });

  const [localBusinessData, setLocalBusinessData] = useState<LocalBusinessData>({
    name: "",
    address: {
      street: "",
      city: "",
      state: "",
      zip: "",
      country: ""
    },
    telephone: "",
    url: "",
    opening_hours: "",
    price_range: ""
  });

  const [productData, setProductData] = useState<ProductData>({
    name: "",
    description: "",
    brand: "",
    price: "",
    currency: "USD",
    availability: "InStock",
    image: "",
    rating_value: undefined,
    review_count: undefined
  });

  const generateSchema = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let endpoint = "";
      let requestData: any = {};

      switch (schemaType) {
        case "organization":
          endpoint = "/api/v1/schema/organization";
          requestData = organizationData;
          break;
        case "article":
          endpoint = "/api/v1/schema/article";
          requestData = articleData;
          break;
        case "local-business":
          endpoint = "/api/v1/schema/local-business";
          requestData = localBusinessData;
          break;
        case "product":
          endpoint = "/api/v1/schema/product";
          requestData = productData;
          break;
      }

      const response = await fetch(`http://localhost:8000${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to generate schema");
      }

      const data: SchemaResponse = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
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
      console.error("Failed to copy text: ", err);
    }
  };

  const renderOrganizationForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Organization Name *
          </label>
          <input
            type="text"
            value={organizationData.name}
            onChange={(e) => setOrganizationData({...organizationData, name: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Your Organization Name"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Website URL *
          </label>
          <input
            type="url"
            value={organizationData.url}
            onChange={(e) => setOrganizationData({...organizationData, url: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com"
            required
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Logo URL
          </label>
          <input
            type="url"
            value={organizationData.logo}
            onChange={(e) => setOrganizationData({...organizationData, logo: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com/logo.png"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contact Type
          </label>
          <input
            type="text"
            value={organizationData.contact_type}
            onChange={(e) => setOrganizationData({...organizationData, contact_type: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="customer service"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number
          </label>
          <input
            type="tel"
            value={organizationData.telephone}
            onChange={(e) => setOrganizationData({...organizationData, telephone: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="+1-555-123-4567"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <input
            type="email"
            value={organizationData.email}
            onChange={(e) => setOrganizationData({...organizationData, email: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="contact@example.com"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={organizationData.description}
          onChange={(e) => setOrganizationData({...organizationData, description: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={3}
          placeholder="Brief description of your organization"
        />
      </div>
    </div>
  );

  const renderArticleForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Headline *
          </label>
          <input
            type="text"
            value={articleData.headline}
            onChange={(e) => setArticleData({...articleData, headline: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Article Title"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Author *
          </label>
          <input
            type="text"
            value={articleData.author}
            onChange={(e) => setArticleData({...articleData, author: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Author Name"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Published Date *
          </label>
          <input
            type="datetime-local"
            value={articleData.date_published}
            onChange={(e) => setArticleData({...articleData, date_published: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Modified Date
          </label>
          <input
            type="datetime-local"
            value={articleData.date_modified}
            onChange={(e) => setArticleData({...articleData, date_modified: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image URL
          </label>
          <input
            type="url"
            value={articleData.image}
            onChange={(e) => setArticleData({...articleData, image: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com/image.jpg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Publisher Name
          </label>
          <input
            type="text"
            value={articleData.publisher_name}
            onChange={(e) => setArticleData({...articleData, publisher_name: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Publisher Name"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={articleData.description}
          onChange={(e) => setArticleData({...articleData, description: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={3}
          placeholder="Brief description of the article"
        />
      </div>
    </div>
  );

  const renderLocalBusinessForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Business Name *
          </label>
          <input
            type="text"
            value={localBusinessData.name}
            onChange={(e) => setLocalBusinessData({...localBusinessData, name: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Your Business Name"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            value={localBusinessData.telephone}
            onChange={(e) => setLocalBusinessData({...localBusinessData, telephone: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="+1-555-123-4567"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Address *
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={localBusinessData.address.street}
            onChange={(e) => setLocalBusinessData({
              ...localBusinessData,
              address: {...localBusinessData.address, street: e.target.value}
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Street Address"
            required
          />
          <input
            type="text"
            value={localBusinessData.address.city}
            onChange={(e) => setLocalBusinessData({
              ...localBusinessData,
              address: {...localBusinessData.address, city: e.target.value}
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="City"
            required
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            value={localBusinessData.address.state}
            onChange={(e) => setLocalBusinessData({
              ...localBusinessData,
              address: {...localBusinessData.address, state: e.target.value}
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="State"
            required
          />
          <input
            type="text"
            value={localBusinessData.address.zip}
            onChange={(e) => setLocalBusinessData({
              ...localBusinessData,
              address: {...localBusinessData.address, zip: e.target.value}
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="ZIP Code"
            required
          />
          <input
            type="text"
            value={localBusinessData.address.country}
            onChange={(e) => setLocalBusinessData({
              ...localBusinessData,
              address: {...localBusinessData.address, country: e.target.value}
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Country"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Website URL
          </label>
          <input
            type="url"
            value={localBusinessData.url}
            onChange={(e) => setLocalBusinessData({...localBusinessData, url: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price Range
          </label>
          <select
            value={localBusinessData.price_range}
            onChange={(e) => setLocalBusinessData({...localBusinessData, price_range: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select price range</option>
            <option value="$">$ (Inexpensive)</option>
            <option value="$$">$$ (Moderate)</option>
            <option value="$$$">$$$ (Expensive)</option>
            <option value="$$$$">$$$$ (Very Expensive)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Opening Hours
        </label>
        <input
          type="text"
          value={localBusinessData.opening_hours}
          onChange={(e) => setLocalBusinessData({...localBusinessData, opening_hours: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Mo-Fr 09:00-17:00"
        />
      </div>
    </div>
  );

  const renderProductForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Name *
          </label>
          <input
            type="text"
            value={productData.name}
            onChange={(e) => setProductData({...productData, name: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Product Name"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Brand *
          </label>
          <input
            type="text"
            value={productData.brand}
            onChange={(e) => setProductData({...productData, brand: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Brand Name"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price *
          </label>
          <input
            type="number"
            step="0.01"
            value={productData.price}
            onChange={(e) => setProductData({...productData, price: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="29.99"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Currency *
          </label>
          <select
            value={productData.currency}
            onChange={(e) => setProductData({...productData, currency: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="CAD">CAD</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Availability *
          </label>
          <select
            value={productData.availability}
            onChange={(e) => setProductData({...productData, availability: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="InStock">In Stock</option>
            <option value="OutOfStock">Out of Stock</option>
            <option value="PreOrder">Pre-Order</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description *
        </label>
        <textarea
          value={productData.description}
          onChange={(e) => setProductData({...productData, description: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={3}
          placeholder="Product description"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image URL
          </label>
          <input
            type="url"
            value={productData.image}
            onChange={(e) => setProductData({...productData, image: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com/product.jpg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rating (1-5)
          </label>
          <input
            type="number"
            min="1"
            max="5"
            step="0.1"
            value={productData.rating_value || ""}
            onChange={(e) => setProductData({...productData, rating_value: e.target.value ? parseFloat(e.target.value) : undefined})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="4.5"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Review Count
          </label>
          <input
            type="number"
            min="0"
            value={productData.review_count || ""}
            onChange={(e) => setProductData({...productData, review_count: e.target.value ? parseInt(e.target.value) : undefined})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="150"
          />
        </div>
      </div>
    </div>
  );

  const renderForm = () => {
    switch (schemaType) {
      case "organization":
        return renderOrganizationForm();
      case "article":
        return renderArticleForm();
      case "local-business":
        return renderLocalBusinessForm();
      case "product":
        return renderProductForm();
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Schema Type Selection */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Select Schema Type
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { value: "organization", label: "Organization" },
            { value: "article", label: "Article" },
            { value: "local-business", label: "Local Business" },
            { value: "product", label: "Product" }
          ].map((type) => (
            <button
              key={type.value}
              onClick={() => setSchemaType(type.value as SchemaType)}
              className={`p-3 rounded-lg border-2 transition-colors ${
                schemaType === type.value
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="bg-gray-50 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {schemaType.charAt(0).toUpperCase() + schemaType.slice(1).replace("-", " ")} Information
        </h3>
        {renderForm()}
      </div>

      {/* Generate Button */}
      <div className="text-center mb-8">
        <button
          onClick={generateSchema}
          disabled={isLoading}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Code className="w-4 h-4" />
              Generate Schema
            </>
          )}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2 text-red-700">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">Error:</span>
          </div>
          <p className="text-red-600 mt-1">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* JSON-LD Output */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">JSON-LD Schema</h3>
              <button
                onClick={() => copyToClipboard(result.json_ld)}
                className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
              >
                {copied ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 text-sm text-gray-800 overflow-x-auto bg-gray-50">
              <code>{result.json_ld}</code>
            </pre>
          </div>

          {/* HTML Script Output */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">HTML Script Tag</h3>
              <button
                onClick={() => copyToClipboard(result.html_script)}
                className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
              >
                {copied ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 text-sm text-gray-800 overflow-x-auto bg-gray-50">
              <code>{result.html_script}</code>
            </pre>
          </div>

          {/* Usage Instructions */}
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-3">How to Use</h3>
            <div className="text-blue-800 space-y-2">
              <p>1. Copy the HTML script tag above</p>
              <p>2. Paste it in the &lt;head&gt; section of your webpage</p>
              <p>3. Test your schema markup using Google's Rich Results Test tool</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}