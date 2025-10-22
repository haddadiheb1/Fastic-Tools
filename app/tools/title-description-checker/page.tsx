"use client";

import { useState } from "react";
import { Ruler } from "lucide-react";
import ToolLayout from "../../components/ToolLayout";

export default function TitleDescriptionChecker() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const titleLength = title.length;
  const descriptionLength = description.length;

  // SEO guidelines
  const titleMin = 30;
  const titleMax = 60;
  const descMin = 120;
  const descMax = 160;

  const getTitleStatus = () => {
    if (titleLength === 0) return { color: "gray", message: "Enter a title" };
    if (titleLength < titleMin)
      return { color: "orange", message: "Too short" };
    if (titleLength > titleMax) return { color: "red", message: "Too long" };
    return { color: "green", message: "Perfect!" };
  };

  const getDescStatus = () => {
    if (descriptionLength === 0)
      return { color: "gray", message: "Enter a description" };
    if (descriptionLength < descMin)
      return { color: "orange", message: "Too short" };
    if (descriptionLength > descMax)
      return { color: "red", message: "Too long" };
    return { color: "green", message: "Perfect!" };
  };

  const titleStatus = getTitleStatus();
  const descStatus = getDescStatus();

  return (
    <ToolLayout
      title="Title & Description Length Checker"
      description="Ensure your meta titles and descriptions are the perfect length"
      icon={Ruler}
      gradient="from-orange-500 to-red-500"
    >
      <div className="space-y-8">
        {/* Title Checker */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meta Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter your meta title..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
            />
          </div>

          {/* Title Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">
                {titleLength} / {titleMax} characters
              </span>
              <span
                className={`font-medium ${
                  titleStatus.color === "green"
                    ? "text-green-600"
                    : titleStatus.color === "orange"
                    ? "text-orange-600"
                    : titleStatus.color === "red"
                    ? "text-red-600"
                    : "text-gray-600"
                }`}
              >
                {titleStatus.message}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  titleStatus.color === "green"
                    ? "bg-green-500"
                    : titleStatus.color === "orange"
                    ? "bg-orange-500"
                    : titleStatus.color === "red"
                    ? "bg-red-500"
                    : "bg-gray-400"
                }`}
                style={{
                  width: `${Math.min((titleLength / titleMax) * 100, 100)}%`,
                }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Min: {titleMin}</span>
              <span>Optimal: {titleMin}-{titleMax}</span>
              <span>Max: {titleMax}</span>
            </div>
          </div>

          {/* Title Preview */}
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">Search Engine Preview</p>
            <p className="text-blue-600 font-medium text-lg">
              {title || "Your Page Title Here"}
            </p>
          </div>
        </div>

        {/* Description Checker */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meta Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter your meta description..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none resize-none"
            />
          </div>

          {/* Description Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">
                {descriptionLength} / {descMax} characters
              </span>
              <span
                className={`font-medium ${
                  descStatus.color === "green"
                    ? "text-green-600"
                    : descStatus.color === "orange"
                    ? "text-orange-600"
                    : descStatus.color === "red"
                    ? "text-red-600"
                    : "text-gray-600"
                }`}
              >
                {descStatus.message}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  descStatus.color === "green"
                    ? "bg-green-500"
                    : descStatus.color === "orange"
                    ? "bg-orange-500"
                    : descStatus.color === "red"
                    ? "bg-red-500"
                    : "bg-gray-400"
                }`}
                style={{
                  width: `${Math.min(
                    (descriptionLength / descMax) * 100,
                    100
                  )}%`,
                }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Min: {descMin}</span>
              <span>Optimal: {descMin}-{descMax}</span>
              <span>Max: {descMax}</span>
            </div>
          </div>

          {/* Description Preview */}
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">Search Engine Preview</p>
            <p className="text-gray-700 text-sm leading-relaxed">
              {description || "Your meta description will appear here..."}
            </p>
          </div>
        </div>

        {/* Tips */}
        <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
          <h3 className="font-semibold text-blue-900 mb-2">💡 SEO Tips</h3>
          <ul className="space-y-1 text-sm text-blue-800">
            <li>• Keep titles between 30-60 characters for optimal display</li>
            <li>
              • Descriptions should be 120-160 characters for best results
            </li>
            <li>• Include your primary keyword in both title and description</li>
            <li>• Make them compelling to improve click-through rates</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}
