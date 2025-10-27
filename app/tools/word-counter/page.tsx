"use client";

import { FileText } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";
import { useState, useEffect } from "react";

export default function WordCounter() {
  const [text, setText] = useState("");
  const [stats, setStats] = useState({
    characters: 0,
    charactersNoSpaces: 0,
    words: 0,
    sentences: 0,
    paragraphs: 0,
    readingTime: 0,
  });

  useEffect(() => {
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, "").length;
    const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
    const sentences = text.trim() === "" ? 0 : text.split(/[.!?]+/).filter(Boolean).length;
    const paragraphs = text.trim() === "" ? 0 : text.split(/\n+/).filter(s => s.trim().length > 0).length;
    const readingTime = Math.ceil(words / 225); // Average reading speed: 225 words per minute

    setStats({
      characters,
      charactersNoSpaces,
      words,
      sentences,
      paragraphs,
      readingTime,
    });
  }, [text]);

  return (
    <ToolLayout
      title="Word Counter"
      description="Count words, characters, and paragraphs in your text"
      icon={FileText}
      gradient="from-green-500 to-emerald-500"
    >
      <div className="space-y-6">
        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
            Enter or paste your text
          </label>
          <textarea
            id="content"
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
            placeholder="Type or paste your text here..."
          ></textarea>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Text Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-white p-3 rounded-md shadow-sm">
              <p className="text-sm text-gray-500">Characters</p>
              <p className="text-2xl font-bold text-blue-600">{stats.characters}</p>
            </div>
            <div className="bg-white p-3 rounded-md shadow-sm">
              <p className="text-sm text-gray-500">Characters (no spaces)</p>
              <p className="text-2xl font-bold text-blue-600">{stats.charactersNoSpaces}</p>
            </div>
            <div className="bg-white p-3 rounded-md shadow-sm">
              <p className="text-sm text-gray-500">Words</p>
              <p className="text-2xl font-bold text-blue-600">{stats.words}</p>
            </div>
            <div className="bg-white p-3 rounded-md shadow-sm">
              <p className="text-sm text-gray-500">Sentences</p>
              <p className="text-2xl font-bold text-blue-600">{stats.sentences}</p>
            </div>
            <div className="bg-white p-3 rounded-md shadow-sm">
              <p className="text-sm text-gray-500">Paragraphs</p>
              <p className="text-2xl font-bold text-blue-600">{stats.paragraphs}</p>
            </div>
            <div className="bg-white p-3 rounded-md shadow-sm">
              <p className="text-sm text-gray-500">Reading Time</p>
              <p className="text-2xl font-bold text-blue-600">
                {stats.readingTime} {stats.readingTime === 1 ? "minute" : "minutes"}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Tips for Better Writing</h3>
          <ul className="list-disc pl-5 text-blue-700 space-y-1">
            <li>Aim for an average sentence length of 15-20 words for readability</li>
            <li>Use a mix of short and long paragraphs to maintain reader interest</li>
            <li>For blog posts, 300-500 words is good for short content, 1000-2000 for comprehensive articles</li>
            <li>Break up long content with subheadings, bullet points, and images</li>
            <li>Read your content aloud to check flow and identify awkward phrasing</li>
          </ul>
        </div>
      </div>
    </ToolLayout>
  );
}