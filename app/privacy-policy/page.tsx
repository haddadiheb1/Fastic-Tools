import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export default function PrivacyPolicy() {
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
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-2xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Privacy Policy</h1>
          </div>

          <p className="text-sm text-gray-500 mb-8">
            Last Updated: October 22, 2025
          </p>

          <div className="prose prose-gray max-w-none space-y-6 text-gray-600 leading-relaxed">
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                1. Introduction
              </h2>
              <p>
                Welcome to Fastic Tools. We respect your privacy and are committed to protecting
                your personal data. This privacy policy will inform you about how we handle your
                data when you visit our website and tell you about your privacy rights.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                2. Information We Collect
              </h2>
              <p>
                Fastic Tools is designed to process all data locally in your browser. We do not
                collect, store, or transmit your personal information or the content you enter
                into our tools. The information processed includes:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Text content you enter into our tools (processed locally)</li>
                <li>Website URLs you provide (processed locally)</li>
                <li>Any configuration settings you specify (stored locally)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                3. How We Use Your Information
              </h2>
              <p>
                All tools on Fastic Tools operate entirely within your web browser. Your data:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Is processed locally on your device</li>
                <li>Is never sent to our servers</li>
                <li>Is not stored by us in any way</li>
                <li>Remains completely private and secure</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                4. Cookies and Tracking
              </h2>
              <p>
                We may use cookies and similar tracking technologies to improve your experience on
                our website. These may include:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Essential Cookies:</strong> Required for the website to function
                  properly
                </li>
                <li>
                  <strong>Analytics Cookies:</strong> Help us understand how visitors interact
                  with our website
                </li>
                <li>
                  <strong>Advertising Cookies:</strong> Used to deliver relevant advertisements
                  (Google AdSense)
                </li>
              </ul>
              <p className="mt-3">
                You can control cookies through your browser settings. However, disabling cookies
                may affect the functionality of our website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                5. Third-Party Services
              </h2>
              <p>
                We use third-party services that may collect information about you:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Google AdSense:</strong> We use Google AdSense to display
                  advertisements. Google may use cookies to serve ads based on your visits to our
                  site and other sites on the Internet. You can opt out of personalized
                  advertising by visiting{" "}
                  <a
                    href="https://www.google.com/settings/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 underline"
                  >
                    Google Ads Settings
                  </a>
                  .
                </li>
                <li>
                  <strong>Google Analytics:</strong> We may use Google Analytics to analyze
                  website traffic and usage patterns. Google Analytics collects information
                  anonymously.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                6. Data Security
              </h2>
              <p>
                Since we do not collect or store your personal data, there is minimal risk of data
                breaches. All processing happens in your browser using secure HTTPS connections.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                7. Your Rights
              </h2>
              <p>You have the right to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Know what data is being collected about you</li>
                <li>Access any personal data we hold about you</li>
                <li>Request correction of any inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Object to processing of your data</li>
                <li>Withdraw consent at any time</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                8. Children&apos;s Privacy
              </h2>
              <p>
                Our service is not directed to children under the age of 13. We do not knowingly
                collect personal information from children under 13. If you are a parent or
                guardian and believe your child has provided us with personal information, please
                contact us.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                9. Changes to This Privacy Policy
              </h2>
              <p>
                We may update our Privacy Policy from time to time. We will notify you of any
                changes by posting the new Privacy Policy on this page and updating the &quot;Last
                Updated&quot; date.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                10. Contact Us
              </h2>
              <p>
                If you have any questions about this Privacy Policy, please contact us at:
              </p>
              <div className="bg-gray-50 rounded-xl p-4 mt-3">
                <p>
                  <strong>Email:</strong>{" "}
                  <a
                    href="mailto:privacy@fastictools.com"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    privacy@fastictools.com
                  </a>
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
