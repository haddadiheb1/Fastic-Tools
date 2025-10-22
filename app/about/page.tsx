import Link from "next/link";
import { ArrowLeft, Settings } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-2xl">
              <Settings className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">About Fastic Tools</h1>
          </div>

          <div className="prose prose-gray max-w-none space-y-4 text-gray-600 leading-relaxed">
            <p className="text-lg">
              Fastic Tools is a comprehensive collection of free online tools designed to help
              website owners, marketers, and SEO professionals optimize their web presence.
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Our Mission</h2>
            <p>
              We believe that powerful SEO tools should be accessible to everyone. Our mission
              is to provide high-quality, easy-to-use tools that help you improve your
              website&apos;s search engine visibility and performance.
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Our Tools</h2>
            <p>
              From meta tag generation to sitemap creation, our toolkit covers essential SEO
              tasks. Each tool is designed with simplicity and effectiveness in mind, allowing
              you to focus on what matters most - growing your online presence.
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Why Choose Us?</h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>100% Free to use - no hidden fees or subscriptions</li>
              <li>No registration required - start using tools immediately</li>
              <li>Clean, intuitive interface for all skill levels</li>
              <li>Regular updates and new tools added frequently</li>
              <li>Mobile-friendly and responsive design</li>
            </ul>

            <div className="bg-blue-50 rounded-xl p-6 mt-8 border border-blue-100">
              <p className="text-blue-900 font-medium">
                Have suggestions for new tools or features? We&apos;d love to hear from you!
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
