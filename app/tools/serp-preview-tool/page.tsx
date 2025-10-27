"use client";

import { Eye } from "lucide-react";
import { useState, useEffect } from "react";
import ToolLayout from "@/app/components/ToolLayout";

export default function SerpPreviewTool() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("https://example.com");
  const [titleCharCount, setTitleCharCount] = useState(0);
  const [descriptionCharCount, setDescriptionCharCount] = useState(0);
  const [titleStatus, setTitleStatus] = useState<"optimal" | "warning" | "danger">("optimal");
  const [descriptionStatus, setDescriptionStatus] = useState<"optimal" | "warning" | "danger">("optimal");

  // Update character counts and statuses when inputs change
  useEffect(() => {
    setTitleCharCount(title.length);
    if (title.length === 0) {
      setTitleStatus("optimal");
    } else if (title.length < 30 || title.length > 60) {
      setTitleStatus("danger");
    } else if (title.length < 40 || title.length > 55) {
      setTitleStatus("warning");
    } else {
      setTitleStatus("optimal");
    }
  }, [title]);

  useEffect(() => {
    setDescriptionCharCount(description.length);
    if (description.length === 0) {
      setDescriptionStatus("optimal");
    } else if (description.length < 70 || description.length > 160) {
      setDescriptionStatus("danger");
    } else if (description.length < 110 || description.length > 150) {
      setDescriptionStatus("warning");
    } else {
      setDescriptionStatus("optimal");
    }
  }, [description]);

  // Format URL for display
  const formatUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname + urlObj.pathname;
    } catch (e) {
      return url;
    }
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
                placeholder="Enter your page title (50-60 characters recommended)"
                maxLength={70}
              />
              <div className="flex justify-between text-sm">
                <span className={getStatusColorClass(titleStatus)}>
                  {titleCharCount} characters
                </span>
                <span className="text-gray-500">
                  {titleStatus === "optimal" ? "Optimal length" : titleStatus === "warning" ? "Near optimal length" : "Not optimal length"}
                </span>
              </div>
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
              <div className="flex justify-between text-sm">
                <span className={getStatusColorClass(descriptionStatus)}>
                  {descriptionCharCount} characters
                </span>
                <span className="text-gray-500">
                  {descriptionStatus === "optimal" ? "Optimal length" : descriptionStatus === "warning" ? "Near optimal length" : "Not optimal length"}
                </span>
              </div>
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
        </div>

        {/* Preview Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">SERP Preview</h3>
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <div className="space-y-1">
              {title ? (
                <h4 className="text-xl text-blue-700 font-medium line-clamp-1">{title}</h4>
              ) : (
                <h4 className="text-xl text-blue-700 font-medium opacity-50">Your Page Title Will Appear Here</h4>
              )}
              
              <div className="text-green-800 text-sm">
                {formatUrl(url)}
              </div>
              
              {description ? (
                <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
              ) : (
                <p className="text-sm text-gray-600 opacity-50">Your meta description will appear here. Make sure it's compelling and includes relevant keywords to improve click-through rates.</p>
              )}
            </div>
          </div>
        </div>

        {/* Tips Section */}
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">SERP Optimization Tips</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Keep titles between 50-60 characters to avoid truncation</li>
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