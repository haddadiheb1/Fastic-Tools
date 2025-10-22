"use client";

import { useState } from "react";
import { FileCode } from "lucide-react";
import ToolLayout from "../../components/ToolLayout";

interface DisallowRule {
  userAgent: string;
  disallow: string;
}

export default function RobotsTxtGenerator() {
  const [sitemapUrl, setSitemapUrl] = useState("");
  const [allowAll, setAllowAll] = useState(true);
  const [rules, setRules] = useState<DisallowRule[]>([
    { userAgent: "*", disallow: "" },
  ]);
  const [result, setResult] = useState("");

  const addRule = () => {
    setRules([...rules, { userAgent: "*", disallow: "" }]);
  };

  const removeRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const updateRule = (
    index: number,
    field: keyof DisallowRule,
    value: string
  ) => {
    const newRules = [...rules];
    newRules[index] = { ...newRules[index], [field]: value };
    setRules(newRules);
  };

  const handleGenerate = () => {
    let robotsTxt = "";

    if (allowAll) {
      robotsTxt = `# Allow all robots complete access
User-agent: *
Disallow:`;
    } else {
      const ruleLines = rules
        .filter((rule) => rule.userAgent.trim())
        .map((rule) => {
          return `User-agent: ${rule.userAgent}
Disallow: ${rule.disallow || "/"}`;
        })
        .join("\n\n");

      robotsTxt = ruleLines;
    }

    if (sitemapUrl.trim()) {
      robotsTxt += `\n\n# Sitemap location
Sitemap: ${sitemapUrl}`;
    }

    setResult(robotsTxt);
  };

  return (
    <ToolLayout
      title="Robots.txt Generator"
      description="Generate robots.txt files to control crawler access"
      icon={FileCode}
      gradient="from-teal-500 to-cyan-500"
    >
      <div className="space-y-6">
        {/* Access Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Access Type
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-3 p-4 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="radio"
                checked={allowAll}
                onChange={() => setAllowAll(true)}
                className="w-4 h-4 text-teal-600"
              />
              <div>
                <div className="font-medium text-gray-900">
                  Allow all robots
                </div>
                <div className="text-sm text-gray-600">
                  Allow all search engines to crawl your entire site
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="radio"
                checked={!allowAll}
                onChange={() => setAllowAll(false)}
                className="w-4 h-4 text-teal-600"
              />
              <div>
                <div className="font-medium text-gray-900">Custom rules</div>
                <div className="text-sm text-gray-600">
                  Define specific rules for different robots
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Custom Rules */}
        {!allowAll && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-700">
                Disallow Rules
              </label>
              <button
                onClick={addRule}
                className="text-sm text-teal-600 hover:text-teal-700 font-medium"
              >
                + Add Rule
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {rules.map((rule, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-xl p-4 space-y-3 border border-gray-200"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        User Agent
                      </label>
                      <input
                        type="text"
                        value={rule.userAgent}
                        onChange={(e) =>
                          updateRule(index, "userAgent", e.target.value)
                        }
                        placeholder="* (all) or Googlebot"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        Disallow Path
                      </label>
                      <input
                        type="text"
                        value={rule.disallow}
                        onChange={(e) =>
                          updateRule(index, "disallow", e.target.value)
                        }
                        placeholder="/admin or leave empty"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all outline-none text-sm"
                      />
                    </div>
                  </div>
                  {rules.length > 1 && (
                    <button
                      onClick={() => removeRule(index)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium"
                    >
                      Remove Rule
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
              <p className="text-sm text-blue-800">
                💡 Common user agents: * (all), Googlebot, Bingbot, Slurp
                (Yahoo)
                <br />
                Leave disallow empty to allow all, or use / to disallow all
              </p>
            </div>
          </div>
        )}

        {/* Sitemap URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sitemap URL (Optional)
          </label>
          <input
            type="text"
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
            placeholder="https://example.com/sitemap.xml"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all outline-none"
          />
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold py-4 px-6 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-200"
        >
          Generate Robots.txt
        </button>

        {/* Result */}
        {result && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900">
                Your Robots.txt File
              </h3>
              <button
                onClick={() => navigator.clipboard.writeText(result)}
                className="text-sm text-teal-600 hover:text-teal-700 font-medium"
              >
                Copy to Clipboard
              </button>
            </div>
            <pre className="bg-gray-900 text-green-400 p-6 rounded-xl overflow-x-auto text-sm font-mono">
              {result}
            </pre>
            <p className="text-sm text-gray-600 mt-2">
              💡 Save this as{" "}
              <code className="bg-gray-100 px-2 py-1 rounded">robots.txt</code>{" "}
              in your website&apos;s root directory
            </p>
          </div>
        )}

        {/* Info Section */}
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-2">
            📚 What is robots.txt?
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            The robots.txt file tells search engine crawlers which URLs they can
            access on your site. This is used mainly to avoid overloading your
            site with requests and to prevent crawling of private or duplicate
            content.
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}
