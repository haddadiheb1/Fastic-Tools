"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import ToolLayout from "../../components/ToolLayout";

export default function WordCounter() {
  const [text, setText] = useState("");

  const stats = {
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, "").length,
    words: text.trim() ? text.trim().split(/\s+/).length : 0,
    sentences: text.trim()
      ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0,
    paragraphs: text.trim()
      ? text.split(/\n\n+/).filter((p) => p.trim().length > 0).length
      : 0,
    readingTime: Math.ceil(
      (text.trim() ? text.trim().split(/\s+/).length : 0) / 200
    ), // Assuming 200 words per minute
  };

  return (
    <ToolLayout
      title="Word Counter"
      description="Count words, characters, and paragraphs in your text"
      icon={FileText}
      gradient="from-green-500 to-emerald-500"
    >
      <div className="space-y-6">
        {/* Input Area */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Enter Your Text
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start typing or paste your text here..."
            rows={12}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none resize-none"
          />
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-blue-600">
              {stats.words}
            </div>
            <div className="text-sm text-gray-600 mt-1">Words</div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-purple-600">
              {stats.characters}
            </div>
            <div className="text-sm text-gray-600 mt-1">Characters</div>
          </div>

          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-pink-600">
              {stats.charactersNoSpaces}
            </div>
            <div className="text-sm text-gray-600 mt-1">
              Characters (no spaces)
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-orange-600">
              {stats.sentences}
            </div>
            <div className="text-sm text-gray-600 mt-1">Sentences</div>
          </div>

          <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-teal-600">
              {stats.paragraphs}
            </div>
            <div className="text-sm text-gray-600 mt-1">Paragraphs</div>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-indigo-600">
              {stats.readingTime}
            </div>
            <div className="text-sm text-gray-600 mt-1">Min Read</div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-sm text-gray-600 text-center">
            💡 Average reading speed: 200 words per minute
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}
