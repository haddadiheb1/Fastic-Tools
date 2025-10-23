"use client";

import { useState } from "react";
import { Code } from "lucide-react";
import ToolLayout from "../../components/ToolLayout";

export default function SchemaMarkupGenerator() {
  const [schemaType, setSchemaType] = useState("LocalBusiness");
  const [formData, setFormData] = useState({
    // Common fields
    name: "",
    description: "",
    url: "",
    
    // LocalBusiness fields
    address: "",
    telephone: "",
    priceRange: "",
    
    // Product fields
    brand: "",
    price: "",
    currency: "USD",
    availability: "InStock",
    
    // Article fields
    headline: "",
    author: "",
    datePublished: "",
    
    // Event fields
    startDate: "",
    endDate: "",
    location: "",
    
    // Recipe fields
    cookTime: "",
    prepTime: "",
    recipeYield: "",
    ingredients: "",
  });

  const [generatedSchema, setGeneratedSchema] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleGenerate = () => {
    let schema: any = {
      "@context": "https://schema.org",
      "@type": schemaType,
    };

    // Add common fields
    if (formData.name) schema.name = formData.name;
    if (formData.description) schema.description = formData.description;
    if (formData.url) schema.url = formData.url;

    // Add type-specific fields
    switch (schemaType) {
      case "LocalBusiness":
        if (formData.address) {
          schema.address = {
            "@type": "PostalAddress",
            "streetAddress": formData.address
          };
        }
        if (formData.telephone) schema.telephone = formData.telephone;
        if (formData.priceRange) schema.priceRange = formData.priceRange;
        break;
        
      case "Product":
        if (formData.brand) {
          schema.brand = {
            "@type": "Brand",
            "name": formData.brand
          };
        }
        if (formData.price) {
          schema.offers = {
            "@type": "Offer",
            "price": formData.price,
            "priceCurrency": formData.currency,
            "availability": `https://schema.org/${formData.availability}`
          };
        }
        break;
        
      case "Article":
        if (formData.headline) schema.headline = formData.headline;
        if (formData.author) {
          schema.author = {
            "@type": "Person",
            "name": formData.author
          };
        }
        if (formData.datePublished) schema.datePublished = formData.datePublished;
        break;
        
      case "Event":
        if (formData.startDate) schema.startDate = formData.startDate;
        if (formData.endDate) schema.endDate = formData.endDate;
        if (formData.location) {
          schema.location = {
            "@type": "Place",
            "name": formData.location
          };
        }
        break;
        
      case "Recipe":
        if (formData.cookTime) schema.cookTime = formData.cookTime;
        if (formData.prepTime) schema.prepTime = formData.prepTime;
        if (formData.recipeYield) schema.recipeYield = formData.recipeYield;
        if (formData.ingredients) {
          schema.recipeIngredient = formData.ingredients.split('\n').filter(item => item.trim() !== '');
        }
        break;
    }

    setGeneratedSchema(`<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`);
  };

  const renderFields = () => {
    // Common fields always shown
    const commonFields = (
      <>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g., Business Name or Product Name"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="A brief description"
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            URL
          </label>
          <input
            type="url"
            name="url"
            value={formData.url}
            onChange={handleInputChange}
            placeholder="https://example.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
          />
        </div>
      </>
    );

    // Type-specific fields
    let specificFields = null;

    switch (schemaType) {
      case "LocalBusiness":
        specificFields = (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="123 Main St, City, State, Zip"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Telephone
              </label>
              <input
                type="tel"
                name="telephone"
                value={formData.telephone}
                onChange={handleInputChange}
                placeholder="+1-234-567-8900"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Range
              </label>
              <input
                type="text"
                name="priceRange"
                value={formData.priceRange}
                onChange={handleInputChange}
                placeholder="$$ or $$$"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
          </>
        );
        break;
        
      case "Product":
        specificFields = (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand
              </label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleInputChange}
                placeholder="Brand Name"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price
              </label>
              <input
                type="text"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="29.99"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Currency
                </label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="CAD">CAD</option>
                  <option value="AUD">AUD</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Availability
                </label>
                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                >
                  <option value="InStock">In Stock</option>
                  <option value="OutOfStock">Out of Stock</option>
                  <option value="PreOrder">Pre-Order</option>
                </select>
              </div>
            </div>
          </>
        );
        break;
        
      case "Article":
        specificFields = (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Headline
              </label>
              <input
                type="text"
                name="headline"
                value={formData.headline}
                onChange={handleInputChange}
                placeholder="Article Headline"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Author
              </label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                placeholder="Author Name"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Published
              </label>
              <input
                type="date"
                name="datePublished"
                value={formData.datePublished}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
          </>
        );
        break;
        
      case "Event":
        specificFields = (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="datetime-local"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="datetime-local"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Event Location"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              />
            </div>
          </>
        );
        break;
        
      case "Recipe":
        specificFields = (
          <>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cook Time
                </label>
                <input
                  type="text"
                  name="cookTime"
                  value={formData.cookTime}
                  onChange={handleInputChange}
                  placeholder="PT1H30M"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">Format: PT1H30M (1h 30m)</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prep Time
                </label>
                <input
                  type="text"
                  name="prepTime"
                  value={formData.prepTime}
                  onChange={handleInputChange}
                  placeholder="PT15M"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">Format: PT15M (15m)</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Yield
                </label>
                <input
                  type="text"
                  name="recipeYield"
                  value={formData.recipeYield}
                  onChange={handleInputChange}
                  placeholder="4 servings"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ingredients
              </label>
              <textarea
                name="ingredients"
                value={formData.ingredients}
                onChange={handleInputChange}
                placeholder="Enter each ingredient on a new line"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
              />
            </div>
          </>
        );
        break;
    }

    return (
      <>
        {commonFields}
        {specificFields}
      </>
    );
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
            Schema Type
          </label>
          <select
            value={schemaType}
            onChange={(e) => setSchemaType(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
          >
            <option value="LocalBusiness">Local Business</option>
            <option value="Product">Product</option>
            <option value="Article">Article</option>
            <option value="Event">Event</option>
            <option value="Recipe">Recipe</option>
          </select>
        </div>

        {/* Input Form */}
        <div className="space-y-4">
          {renderFields()}
        </div>

        {/* Generate Button */}
        <div className="flex justify-center">
          <button
            onClick={handleGenerate}
            className="px-8 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-medium rounded-xl hover:opacity-90 transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            Generate Schema Markup
          </button>
        </div>

        {/* Result */}
        {generatedSchema && (
          <div className="mt-8">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Generated Schema Markup</h3>
            <div className="relative">
              <pre className="bg-gray-50 p-4 rounded-xl overflow-x-auto text-sm text-gray-800 border border-gray-200">
                {generatedSchema}
              </pre>
              <button
                onClick={() => navigator.clipboard.writeText(generatedSchema)}
                className="absolute top-2 right-2 p-2 bg-white rounded-md border border-gray-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                title="Copy to clipboard"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Add this code to the &lt;head&gt; section of your HTML.
            </p>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}