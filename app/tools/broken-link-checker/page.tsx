import BrokenLinkChecker from "../../../frontend/components/BrokenLinkChecker";
import { Link2 } from "lucide-react";

export default function BrokenLinkCheckerPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl mb-4">
            <Link2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Broken Link Checker
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Scan your website for broken links and improve your SEO performance
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <BrokenLinkChecker />

          {/* SEO Tips */}
          <div className="mt-8 bg-blue-50 rounded-xl p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Why Check for Broken Links?
            </h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>Improve user experience and reduce bounce rates</li>
              <li>Maintain SEO rankings and search engine trust</li>
              <li>Ensure all internal navigation works properly</li>
              <li>Identify outdated or moved content</li>
              <li>Professional website maintenance</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}