import Link from "next/link";
import { ArrowLeft, Mail, MessageSquare, Globe } from "lucide-react";

export default function Contact() {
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
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Contact Us</h1>

          <div className="space-y-6 text-gray-600 leading-relaxed">
            <p className="text-lg">
              We&apos;re here to help! Whether you have questions, feedback, or suggestions for
              new tools, we&apos;d love to hear from you.
            </p>

            <div className="grid gap-6 mt-8">
              {/* Email */}
              <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                <div className="bg-blue-500 p-3 rounded-xl">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Email Us</h3>
                  <p className="text-gray-600 text-sm mb-2">
                    For general inquiries and support
                  </p>
                  <a
                    href="mailto:support@fastictools.com"
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    support@fastictools.com
                  </a>
                </div>
              </div>

              {/* Feedback */}
              <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
                <div className="bg-purple-500 p-3 rounded-xl">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Feedback & Suggestions</h3>
                  <p className="text-gray-600 text-sm mb-2">
                    Help us improve by sharing your ideas
                  </p>
                  <a
                    href="mailto:feedback@fastictools.com"
                    className="text-purple-600 hover:text-purple-700 font-medium"
                  >
                    feedback@fastictools.com
                  </a>
                </div>
              </div>

              {/* Website */}
              <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200">
                <div className="bg-green-500 p-3 rounded-xl">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Visit Our Website</h3>
                  <p className="text-gray-600 text-sm mb-2">
                    Learn more about our tools and services
                  </p>
                  <Link
                    href="/"
                    className="text-green-600 hover:text-green-700 font-medium"
                  >
                    www.fastictools.com
                  </Link>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 mt-8 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">Response Time</h3>
              <p className="text-sm text-gray-600">
                We typically respond to all inquiries within 24-48 hours during business days.
                Thank you for your patience!
              </p>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 mt-8 border border-blue-100">
              <h3 className="font-semibold text-gray-900 mb-3">Business Information</h3>
              <div className="text-sm text-gray-600 space-y-2">
                <p><strong>Service Name:</strong> Fastic Tools</p>
                <p><strong>Description:</strong> Free Online SEO & Marketing Tools</p>
                <p><strong>Email:</strong> support@fastictools.com</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
