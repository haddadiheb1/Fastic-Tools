"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import ToolLayout from "../../components/ToolLayout";

interface UrlEntry {
  url: string;
  priority: string;
  changefreq: string;
}

export default function SitemapGenerator() {
  const [domain, setDomain] = useState("");
  const [urls, setUrls] = useState<UrlEntry[]>([
    { url: "", priority: "0.8", changefreq: "weekly" },
  ]);
  const [result, setResult] = useState("");

  const addUrl = () => {
    setUrls([...urls, { url: "", priority: "0.8", changefreq: "weekly" }]);
  };

  const removeUrl = (index: number) => {
    setUrls(urls.filter((_, i) => i !== index));
  };

  const updateUrl = (index: number, field: keyof UrlEntry, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = { ...newUrls[index], [field]: value };
    setUrls(newUrls);
  };

  const handleGenerate = () => {
    const today = new Date().toISOString().split("T")[0];
    const baseDomain = domain.trim().replace(/\/$/, "");

    const urlEntries = urls
      .filter((entry) => entry.url.trim())
      .map((entry) => {
        const fullUrl = entry.url.startsWith("http")
          ? entry.url
          : `${baseDomain}${entry.url.startsWith("/") ? "" : "/"}${entry.url}`;

        return `  <url>
    <loc>${fullUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`;
      })
      .join("\n");

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;

    setResult(sitemap);
  };

  return (
    <ToolLayout
      title="Sitemap Generator"
      description="Create XML sitemaps for search engine indexing"
      icon={Globe}
      gradient="from-indigo-500 to-purple-500"
    >
      <div className="space-y-6">
        {/* Domain Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Website Domain *
          </label>
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="https://example.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
          />
        </div>

        {/* URL Entries */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-gray-700">
              Pages / URLs
            </label>
            <button
              onClick={addUrl}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              + Add URL
            </button>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {urls.map((entry, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-xl p-4 space-y-3 border border-gray-200"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="text"
                    value={entry.url}
                    onChange={(e) => updateUrl(index, "url", e.target.value)}
                    placeholder="/about or https://example.com/page"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-sm"
                  />
                  {urls.length > 1 && (
                    <button
                      onClick={() => removeUrl(index)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Priority
                    </label>
                    <select
                      value={entry.priority}
                      onChange={(e) =>
                        updateUrl(index, "priority", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-sm"
                    >
                      <option value="1.0">1.0 (Highest)</option>
                      <option value="0.9">0.9</option>
                      <option value="0.8">0.8</option>
                      <option value="0.7">0.7</option>
                      <option value="0.6">0.6</option>
                      <option value="0.5">0.5</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Change Frequency
                    </label>
                    <select
                      value={entry.changefreq}
                      onChange={(e) =>
                        updateUrl(index, "changefreq", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-sm"
                    >
                      <option value="always">Always</option>
                      <option value="hourly">Hourly</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                      <option value="never">Never</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!domain.trim() || urls.every((u) => !u.url.trim())}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold py-4 px-6 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Generate Sitemap
        </button>

        {/* Result */}
        {result && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900">
                Your Sitemap XML
              </h3>
              <button
                onClick={() => navigator.clipboard.writeText(result)}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Copy to Clipboard
              </button>
            </div>
            <pre className="bg-gray-900 text-green-400 p-6 rounded-xl overflow-x-auto text-sm font-mono max-h-96 overflow-y-auto">
              {result}
            </pre>
            <p className="text-sm text-gray-600 mt-2">
              💡 Save this as <code className="bg-gray-100 px-2 py-1 rounded">sitemap.xml</code> in your website&apos;s root directory
            </p>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
