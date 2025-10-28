"use client";

import { FileCode } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState } from "react";

interface Rule {
  userAgent: string;
  allow: string[];
  disallow: string[];
}

export default function RobotsTxtGenerator() {
  const [siteUrl, setSiteUrl] = useState("");
  const [sitemapUrl, setSitemapUrl] = useState("");
  const [crawlDelay, setCrawlDelay] = useState<number | undefined>(undefined);
  const [allowAll, setAllowAll] = useState(false);
  const [disallowAll, setDisallowAll] = useState(false);
  const [rules, setRules] = useState<Rule[]>([
    { userAgent: "*", allow: [], disallow: ["/admin", "/private"] }
  ]);
  const [generatedContent, setGeneratedContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const addRule = () => {
    setRules([...rules, { userAgent: "*", allow: [], disallow: [] }]);
  };

  const removeRule = (index: number) => {
    const updatedRules = [...rules];
    updatedRules.splice(index, 1);
    setRules(updatedRules);
  };

  const updateUserAgent = (index: number, value: string) => {
    const updatedRules = [...rules];
    updatedRules[index].userAgent = value;
    setRules(updatedRules);
  };

  const addPath = (ruleIndex: number, type: "allow" | "disallow", path: string = "") => {
    const updatedRules = [...rules];
    updatedRules[ruleIndex][type].push(path);
    setRules(updatedRules);
  };

  const updatePath = (ruleIndex: number, type: "allow" | "disallow", pathIndex: number, value: string) => {
    const updatedRules = [...rules];
    updatedRules[ruleIndex][type][pathIndex] = value;
    setRules(updatedRules);
  };

  const removePath = (ruleIndex: number, type: "allow" | "disallow", pathIndex: number) => {
    const updatedRules = [...rules];
    updatedRules[ruleIndex][type].splice(pathIndex, 1);
    setRules(updatedRules);
  };

  const generateRobotsTxt = async () => {
    if (!siteUrl.trim()) {
      setError("Site URL is required");
      return;
    }
    
    setIsGenerating(true);
    setError("");
    setGeneratedContent("");
    
    try {
      // Prepare custom rules for API
      const customRules = rules.map(rule => ({
        userAgent: rule.userAgent,
        allow: rule.allow.filter(path => path.trim()),
        disallow: rule.disallow.filter(path => path.trim())
      })).filter(rule => rule.allow.length > 0 || rule.disallow.length > 0 || rule.userAgent !== "*");

      const response = await fetch('/api/robots-txt-generator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          siteUrl: siteUrl.trim(),
          allowAll,
          disallowAll,
          customRules: customRules.length > 0 ? customRules : undefined,
          sitemapUrl: sitemapUrl.trim() || undefined,
          crawlDelay: crawlDelay || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate robots.txt');
      }

      const data = await response.json();
      setGeneratedContent(data.data.robotsTxt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadRobotsTxt = () => {
    if (!generatedContent) return;
    
    const blob = new Blob([generatedContent], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "robots.txt");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ToolLayout
      title="Robots.txt Generator"
      description="Generate robots.txt files to control crawler access"
      icon={FileCode}
      gradient="from-teal-500 to-cyan-500"
    >
      <div className="space-y-6">
        <div>
          <label htmlFor="siteUrl" className="block text-sm font-medium text-gray-700 mb-1">
            Site URL *
          </label>
          <input
            type="text"
            id="siteUrl"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="e.g. https://example.com"
          />
          <p className="mt-1 text-sm text-gray-500">
            Required for generating proper Host directive and default sitemap URL
          </p>
        </div>

        <div>
          <label htmlFor="sitemap" className="block text-sm font-medium text-gray-700 mb-1">
            Sitemap URL (optional)
          </label>
          <input
            type="text"
            id="sitemap"
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="e.g. https://example.com/sitemap.xml"
          />
          <p className="mt-1 text-sm text-gray-500">
            Leave empty to auto-generate based on site URL
          </p>
        </div>

        <div>
          <label htmlFor="crawlDelay" className="block text-sm font-medium text-gray-700 mb-1">
            Crawl Delay (seconds, optional)
          </label>
          <input
            type="number"
            id="crawlDelay"
            value={crawlDelay || ""}
            onChange={(e) => setCrawlDelay(e.target.value ? parseInt(e.target.value) : undefined)}
            min="0"
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="e.g. 1"
          />
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-medium text-gray-900">Quick Options</h3>
          <div className="flex space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={allowAll}
                onChange={(e) => {
                  setAllowAll(e.target.checked);
                  if (e.target.checked) setDisallowAll(false);
                }}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Allow all crawlers</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={disallowAll}
                onChange={(e) => {
                  setDisallowAll(e.target.checked);
                  if (e.target.checked) setAllowAll(false);
                }}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Disallow all crawlers</span>
            </label>
          </div>
        </div>

        {!allowAll && !disallowAll && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Custom Rules</h3>
              <button
                onClick={addRule}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Add Rule
              </button>
            </div>

            {rules.map((rule, ruleIndex) => (
              <div key={ruleIndex} className="bg-gray-50 p-4 rounded-md space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <label htmlFor={`userAgent-${ruleIndex}`} className="block text-sm font-medium text-gray-700 mb-1">
                      User Agent
                    </label>
                    <input
                      type="text"
                      id={`userAgent-${ruleIndex}`}
                      value={rule.userAgent}
                      onChange={(e) => updateUserAgent(ruleIndex, e.target.value)}
                      className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                      placeholder="e.g. *, Googlebot"
                    />
                  </div>
                  <button
                    onClick={() => removeRule(ruleIndex)}
                    className="ml-4 text-red-600 hover:text-red-800"
                    disabled={rules.length === 1}
                  >
                    Remove
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-700">Allow Paths</h4>
                    <button
                      onClick={() => addPath(ruleIndex, "allow")}
                      className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-md hover:bg-green-200"
                    >
                      Add Path
                    </button>
                  </div>
                  {rule.allow.map((path, pathIndex) => (
                    <div key={pathIndex} className="flex items-center mb-2">
                      <input
                        type="text"
                        value={path}
                        onChange={(e) => updatePath(ruleIndex, "allow", pathIndex, e.target.value)}
                        className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                        placeholder="e.g. /public"
                      />
                      <button
                        onClick={() => removePath(ruleIndex, "allow", pathIndex)}
                        className="ml-2 text-red-600 hover:text-red-800"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-700">Disallow Paths</h4>
                    <button
                      onClick={() => addPath(ruleIndex, "disallow")}
                      className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-md hover:bg-red-200"
                    >
                      Add Path
                    </button>
                  </div>
                  {rule.disallow.map((path, pathIndex) => (
                    <div key={pathIndex} className="flex items-center mb-2">
                      <input
                        type="text"
                        value={path}
                        onChange={(e) => updatePath(ruleIndex, "disallow", pathIndex, e.target.value)}
                        className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                        placeholder="e.g. /admin"
                      />
                      <button
                        onClick={() => removePath(ruleIndex, "disallow", pathIndex)}
                        className="ml-2 text-red-600 hover:text-red-800"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-center">
          <button
            onClick={generateRobotsTxt}
            disabled={!siteUrl.trim() || isGenerating}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isGenerating ? "Generating..." : "Generate robots.txt"}
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {generatedContent && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Generated robots.txt</h3>
            <div className="bg-gray-800 rounded-md p-4 overflow-x-auto">
              <pre className="text-gray-200 text-sm whitespace-pre-wrap">{generatedContent}</pre>
            </div>
            <div className="flex justify-end">
              <button
                onClick={downloadRobotsTxt}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Download robots.txt
              </button>
            </div>
          </div>
        )}

        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">How it works</h3>
          <ol className="list-decimal pl-5 text-blue-700 space-y-1">
            <li>Enter your site URL (required for proper Host directive)</li>
            <li>Choose quick options or configure custom rules for different crawlers</li>
            <li>Optionally set crawl delay and custom sitemap URL</li>
            <li>Generate and download your robots.txt file</li>
            <li>Upload it to your website's root directory</li>
            <li>Verify it's accessible at yourdomain.com/robots.txt</li>
          </ol>
        </div>
      </div>
    </ToolLayout>
  );
}