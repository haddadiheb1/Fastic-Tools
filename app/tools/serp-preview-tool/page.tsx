"use client";

import { useState, useEffect } from "react";
import { Search, Globe, Calendar } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

export default function SerpPreviewTool() {
  const [title, setTitle] = useState("Your Page Title");
  const [description, setDescription] = useState("This is your meta description that will appear in search results. Make it compelling to increase click-through rates.");
  const [url, setUrl] = useState("https://example.com/page");
  const [titleLength, setTitleLength] = useState(0);
  const [descriptionLength, setDescriptionLength] = useState(0);
  const [date, setDate] = useState("");

  useEffect(() => {
    setTitleLength(title.length);
    setDescriptionLength(description.length);
    
    // Set current date in format "MMM DD, YYYY"
    const now = new Date();
    setDate(now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
  }, [title, description]);

  const getTitleClass = () => {
    if (titleLength > 60) return "text-red-500";
    if (titleLength > 50) return "text-yellow-500";
    return "text-green-500";
  };

  const getDescriptionClass = () => {
    if (descriptionLength > 160) return "text-red-500";
    if (descriptionLength > 140) return "text-yellow-500";
    return "text-green-500";
  };

  const formatUrl = (url: string) => {
    // Remove protocol for display
    return url.replace(/^https?:\/\//, '');
  };

  return (
    <ToolLayout
      title="SERP Preview Tool"
      description="See how your page will appear in Google search results"
      icon={Search}
      gradient="from-blue-500 to-cyan-500"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Enter Your Page Details</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title Tag
                <span className={`ml-2 text-sm ${getTitleClass()}`}>
                  ({titleLength}/60 characters)
                </span>
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                maxLength={70}
              />
              {titleLength > 60 && (
                <p className="mt-1 text-sm text-red-500">
                  Your title is too long and may be truncated in search results.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Meta Description
                <span className={`ml-2 text-sm ${getDescriptionClass()}`}>
                  ({descriptionLength}/160 characters)
                </span>
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                maxLength={200}
              />
              {descriptionLength > 160 && (
                <p className="mt-1 text-sm text-red-500">
                  Your description is too long and may be truncated in search results.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-1">
                URL
              </label>
              <div className="flex rounded-md shadow-sm">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                  https://
                </span>
                <input
                  type="text"
                  id="url"
                  value={url.replace(/^https?:\/\//, '')}
                  onChange={(e) => setUrl(`https://${e.target.value}`)}
                  className="flex-1 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Search Result Preview</h2>
          
          <div className="border border-gray-200 rounded-lg p-4 max-w-2xl">
            {/* Google-like SERP Preview */}
            <div className="space-y-1">
              <div className="flex items-center text-xs text-gray-500 mb-1">
                <span>{formatUrl(url)}</span>
                <span className="mx-1">·</span>
                <Calendar className="h-3 w-3 mr-1" />
                <span>{date}</span>
              </div>
              <h3 className="text-xl text-blue-700 font-medium hover:underline cursor-pointer">
                {title.length > 60 ? `${title.substring(0, 60)}...` : title}
              </h3>
              <p className="text-sm text-gray-600 leading-snug">
                {description.length > 160
                  ? `${description.substring(0, 160)}...`
                  : description}
              </p>
            </div>
          </div>

          <div className="mt-6 bg-blue-50 border border-blue-100 rounded-md p-4">
            <h3 className="text-md font-medium text-blue-800 mb-2">SERP Optimization Tips</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Keep your title between 50-60 characters for optimal display</li>
              <li>• Write meta descriptions between 140-160 characters</li>
              <li>• Include your primary keyword in both title and description</li>
              <li>• Make your title compelling to increase click-through rates</li>
              <li>• Use structured data to enhance your search appearance</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Mobile Preview</h2>
          
          <div className="border border-gray-200 rounded-lg p-4 max-w-sm mx-auto">
            {/* Mobile SERP Preview */}
            <div className="space-y-1">
              <div className="flex items-center text-xs text-gray-500 mb-1">
                <span>{formatUrl(url)}</span>
              </div>
              <h3 className="text-base text-blue-700 font-medium hover:underline cursor-pointer">
                {title.length > 45 ? `${title.substring(0, 45)}...` : title}
              </h3>
              <p className="text-xs text-gray-600 leading-snug">
                {description.length > 120
                  ? `${description.substring(0, 120)}...`
                  : description}
              </p>
            </div>
          </div>
          
          <p className="text-sm text-gray-500 mt-4 text-center">
            Note: Mobile search results typically show fewer characters than desktop.
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}