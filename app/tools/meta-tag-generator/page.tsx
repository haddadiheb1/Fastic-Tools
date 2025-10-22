"use client";

import { useState } from "react";
import { Tag } from "lucide-react";
import ToolLayout from "../../components/ToolLayout";

export default function MetaTagGenerator() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    keywords: "",
    author: "",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  });

  const [result, setResult] = useState("");

  const handleGenerate = () => {
    const metaTags = `<!-- Primary Meta Tags -->
<title>${formData.title || "Your Page Title"}</title>
<meta name="title" content="${formData.title || "Your Page Title"}" />
<meta name="description" content="${formData.description || "Your page description"}" />
${formData.keywords ? `<meta name="keywords" content="${formData.keywords}" />` : ""}
${formData.author ? `<meta name="author" content="${formData.author}" />` : ""}

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:title" content="${formData.ogTitle || formData.title || "Your Page Title"}" />
<meta property="og:description" content="${formData.ogDescription || formData.description || "Your page description"}" />
${formData.ogImage ? `<meta property="og:image" content="${formData.ogImage}" />` : ""}

<!-- Twitter -->
<meta property="twitter:card" content="summary_large_image" />
<meta property="twitter:title" content="${formData.ogTitle || formData.title || "Your Page Title"}" />
<meta property="twitter:description" content="${formData.ogDescription || formData.description || "Your page description"}" />
${formData.ogImage ? `<meta property="twitter:image" content="${formData.ogImage}" />` : ""}`;

    setResult(metaTags);
  };

  return (
    <ToolLayout
      title="Meta Tag Generator"
      description="Generate SEO-friendly meta tags for your website instantly"
      icon={Tag}
      gradient="from-blue-500 to-cyan-500"
    >
      <div className="space-y-6">
        {/* Input Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Page Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="e.g., Best SEO Tools 2025"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="A brief description of your page (150-160 characters recommended)"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
            />
            <p className="text-sm text-gray-500 mt-1">
              {formData.description.length} characters
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keywords
            </label>
            <input
              type="text"
              value={formData.keywords}
              onChange={(e) =>
                setFormData({ ...formData, keywords: e.target.value })
              }
              placeholder="seo tools, marketing, analytics"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Author
            </label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) =>
                setFormData({ ...formData, author: e.target.value })
              }
              placeholder="Your name or company"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OG Image URL
            </label>
            <input
              type="text"
              value={formData.ogImage}
              onChange={(e) =>
                setFormData({ ...formData, ogImage: e.target.value })
              }
              placeholder="https://example.com/image.jpg"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
            />
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold py-4 px-6 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-200"
        >
          Generate Meta Tags
        </button>

        {/* Result */}
        {result && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900">
                Your Meta Tags
              </h3>
              <button
                onClick={() => navigator.clipboard.writeText(result)}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Copy to Clipboard
              </button>
            </div>
            <pre className="bg-gray-900 text-green-400 p-6 rounded-xl overflow-x-auto text-sm font-mono">
              {result}
            </pre>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
