"use client";

import { Eye } from "lucide-react";
import { useState } from "react";
import ToolLayout from "@/app/components/ToolLayout";

interface SerpPreviewData {
  title: string;
  description: string;
  url: string;
  displayUrl: string;
  titleLength: number;
  descriptionLength: number;
  isTitleOptimal: boolean;
  isDescriptionOptimal: boolean;
}

export default function SerpPreviewTool() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("https://example.com");
  const [previewData, setPreviewData] = useState<SerpPreviewData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate SERP preview using API
  const generatePreview = async () => {
    if (!title.trim() || !description.trim() || !url.trim()) {
      setError("Please fill in all fields");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('/api/serp-preview', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          url: url.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to generate preview');
      }

      setPreviewData(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Get status based on optimization
  const getTitleStatus = (): "optimal" | "warning" | "danger" => {
    if (!previewData) return "optimal";
    const length = previewData.titleLength;
    if (length === 0) return "optimal";
    if (length < 30 || length > 60) return "danger";
    if (length < 40 || length > 55) return "warning";
    return "optimal";
  };

  const getDescriptionStatus = (): "optimal" | "warning" | "danger" => {
    if (!previewData) return "optimal";
    const length = previewData.descriptionLength;
    if (length === 0) return "optimal";
    if (length < 70 || length > 160) return "danger";
    if (length < 110 || length > 150) return "warning";
    return "optimal";
  };

  // Get status color class
  const getStatusColorClass = (status: "optimal" | "warning" | "danger"): string => {
    switch (status) {
      case "optimal":
        return "text-green-600";
      case "warning":
        return "text-yellow-600";
      case "danger":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const titleStatus = getTitleStatus();
  const descriptionStatus = getDescriptionStatus();

  return (
    <ToolLayout
      title="SERP Preview Tool"
      description="See how your page will appear in Google search results"
      icon={Eye}
      gradient="from-orange-500 to-amber-500"
    >
      <div className="space-y-8">
        {/* Input Section */}
        <div className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title Tag
            </label>
            <div className="flex flex-col space-y-2">
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
                placeholder="Enter your page title"
              />
              {previewData && (
                <div className="flex justify-between text-sm">
                  <span className={getStatusColorClass(titleStatus)}>
                    {previewData.titleLength} characters
                  </span>
                  <span className="text-gray-500">
                    {titleStatus === "optimal" ? "Optimal length" : titleStatus === "warning" ? "Near optimal length" : "Not optimal length"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Meta Description
            </label>
            <div className="flex flex-col space-y-2">
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
                placeholder="Enter your meta description (120-150 characters recommended)"
                rows={3}
                maxLength={200}
              />
              {previewData && (
                <div className="flex justify-between text-sm">
                  <span className={getStatusColorClass(descriptionStatus)}>
                    {previewData.descriptionLength} characters
                  </span>
                  <span className="text-gray-500">
                    {descriptionStatus === "optimal" ? "Optimal length" : descriptionStatus === "warning" ? "Near optimal length" : "Not optimal length"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-1">
              URL
            </label>
            <input
              type="text"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
              placeholder="https://example.com/your-page"
            />
          </div>

          <button
            onClick={generatePreview}
            disabled={isAnalyzing || !title.trim() || !description.trim() || !url.trim()}
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white py-3 px-4 rounded-md font-medium hover:from-orange-600 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isAnalyzing ? 'Generating Preview...' : 'Generate SERP Preview'}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Preview Section */}
        {previewData && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">SERP Preview</h3>
            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
              <div className="space-y-1">
                <h4 className="text-xl text-blue-700 font-medium line-clamp-1">
                  {previewData.title}
                </h4>
                
                <div className="text-green-800 text-sm">
                  {previewData.displayUrl}
                </div>
                
                <p className="text-sm text-gray-600 line-clamp-2">
                  {previewData.description}
                </p>
              </div>
            </div>

            {/* Optimization Status */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-md font-medium text-gray-900 mb-2">Optimization Status</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Title Length:</span>
                  <span className={`text-sm font-medium ${getStatusColorClass(titleStatus)}`}>
                    {previewData.isTitleOptimal ? '✓ Optimal' : '⚠ Needs optimization'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Description Length:</span>
                  <span className={`text-sm font-medium ${getStatusColorClass(descriptionStatus)}`}>
                    {previewData.isDescriptionOptimal ? '✓ Optimal' : '⚠ Needs optimization'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">SERP Optimization Tips</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Titles between 50-60 characters display fully in search results (longer titles may be truncated)</li>
            <li>Meta descriptions should be 120-150 characters for optimal display</li>
            <li>Include your primary keyword in both title and description</li>
            <li>Make your title compelling to improve click-through rates</li>
            <li>Use action words in your description to encourage clicks</li>
            <li>Ensure your URL is descriptive and includes relevant keywords</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}