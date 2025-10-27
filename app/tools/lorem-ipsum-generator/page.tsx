"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import ToolLayout from "@/app/components/ToolLayout";

export default function LoremIpsumGenerator() {
  const [paragraphs, setParagraphs] = useState(3);
  const [wordsPerParagraph, setWordsPerParagraph] = useState(50);
  const [includeHTML, setIncludeHTML] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const [copied, setCopied] = useState(false);

  // Lorem ipsum dictionary
  const loremWords = [
    "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit", 
    "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore", 
    "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud", "exercitation", 
    "ullamco", "laboris", "nisi", "ut", "aliquip", "ex", "ea", "commodo", "consequat", 
    "duis", "aute", "irure", "dolor", "in", "reprehenderit", "in", "voluptate", "velit", 
    "esse", "cillum", "dolore", "eu", "fugiat", "nulla", "pariatur", "excepteur", "sint", 
    "occaecat", "cupidatat", "non", "proident", "sunt", "in", "culpa", "qui", "officia", 
    "deserunt", "mollit", "anim", "id", "est", "laborum"
  ];

  const generateText = () => {
    let result = "";
    
    for (let i = 0; i < paragraphs; i++) {
      let paragraph = "";
      
      // First sentence of each paragraph starts with "Lorem ipsum dolor sit amet"
      if (i === 0) {
        paragraph = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. ";
      } else {
        paragraph = capitalizeFirstLetter(getRandomWord()) + " ";
      }
      
      // Generate the rest of the paragraph
      const wordsToGenerate = i === 0 ? wordsPerParagraph - 5 : wordsPerParagraph;
      
      for (let j = 0; j < wordsToGenerate; j++) {
        paragraph += getRandomWord();
        
        // Add period at the end of sentences (roughly every 8-15 words)
        if (j > 0 && j < wordsToGenerate - 1 && j % getRandomInt(8, 15) === 0) {
          paragraph += ". " + capitalizeFirstLetter(getRandomWord()) + " ";
        } else if (j < wordsToGenerate - 1) {
          paragraph += " ";
        }
      }
      
      // Ensure paragraph ends with a period
      if (!paragraph.endsWith(". ")) {
        paragraph = paragraph.trim() + ".";
      }
      
      if (includeHTML) {
        result += `<p>${paragraph}</p>${i < paragraphs - 1 ? '\n\n' : ''}`;
      } else {
        result += paragraph + (i < paragraphs - 1 ? '\n\n' : '');
      }
    }
    
    setGeneratedText(result);
  };

  const getRandomWord = () => {
    return loremWords[Math.floor(Math.random() * loremWords.length)];
  };

  const getRandomInt = (min: number, max: number) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  const capitalizeFirstLetter = (string: string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Lorem Ipsum Generator"
      description="Generate placeholder text for your designs and layouts"
      icon={FileText}
      gradient="from-gray-500 to-gray-700"
    >
      <div className="space-y-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Generator Settings</h2>
          
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="paragraphs" className="block text-sm font-medium text-gray-700 mb-1">
                Number of Paragraphs
              </label>
              <input
                type="number"
                id="paragraphs"
                min="1"
                max="10"
                value={paragraphs}
                onChange={(e) => setParagraphs(parseInt(e.target.value))}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              />
            </div>
            
            <div>
              <label htmlFor="wordsPerParagraph" className="block text-sm font-medium text-gray-700 mb-1">
                Words Per Paragraph
              </label>
              <input
                type="number"
                id="wordsPerParagraph"
                min="10"
                max="200"
                value={wordsPerParagraph}
                onChange={(e) => setWordsPerParagraph(parseInt(e.target.value))}
                className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              />
            </div>
          </div>
          
          <div className="mt-4">
            <div className="flex items-center">
              <input
                id="includeHTML"
                type="checkbox"
                checked={includeHTML}
                onChange={(e) => setIncludeHTML(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="includeHTML" className="ml-2 block text-sm text-gray-700">
                Include HTML Paragraph Tags
              </label>
            </div>
          </div>
          
          <button
            onClick={generateText}
            className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Generate Lorem Ipsum
          </button>
        </div>
        
        {generatedText && (
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium">Generated Text</h2>
              <button
                onClick={copyToClipboard}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-md">
              <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700">
                {generatedText}
              </pre>
            </div>
          </div>
        )}
        
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-lg font-medium text-blue-800 mb-2">About Lorem Ipsum</h3>
          <p className="text-blue-700 mb-2">
            Lorem Ipsum is dummy text used in the design and publishing industries. It has been the industry's standard dummy text since the 1500s.
          </p>
          <p className="text-blue-700">
            Using placeholder text allows designers to focus on visual elements without being distracted by readable content.
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}