import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export default function TermsOfService() {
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
            <div className="bg-gradient-to-br from-green-500 to-teal-600 p-3 rounded-2xl">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Terms of Service</h1>
          </div>

          <p className="text-sm text-gray-500 mb-8">
            Last Updated: October 22, 2025
          </p>

          <div className="prose prose-gray max-w-none space-y-6 text-gray-600 leading-relaxed">
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                1. Agreement to Terms
              </h2>
              <p>
                By accessing and using Fastic Tools, you agree to be bound by these Terms of
                Service and all applicable laws and regulations. If you do not agree with any of
                these terms, you are prohibited from using or accessing this site.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                2. Use License
              </h2>
              <p>
                Permission is granted to temporarily use Fastic Tools for personal, non-commercial
                purposes. This is the grant of a license, not a transfer of title, and under this
                license you may not:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Modify or copy the materials</li>
                <li>
                  Use the materials for any commercial purpose or for any public display
                </li>
                <li>
                  Attempt to reverse engineer any software contained on Fastic Tools website
                </li>
                <li>
                  Remove any copyright or other proprietary notations from the materials
                </li>
                <li>
                  Transfer the materials to another person or &quot;mirror&quot; the materials on
                  any other server
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                3. Service Description
              </h2>
              <p>
                Fastic Tools provides free online SEO and marketing tools including but not
                limited to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Meta Tag Generator</li>
                <li>Keyword Density Checker</li>
                <li>Word Counter</li>
                <li>Title & Description Length Checker</li>
                <li>Sitemap Generator</li>
                <li>Robots.txt Generator</li>
              </ul>
              <p className="mt-3">
                All tools are provided &quot;as is&quot; and we reserve the right to modify,
                suspend, or discontinue any part of our services at any time.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                4. Disclaimer
              </h2>
              <p>
                The materials on Fastic Tools are provided on an &quot;as is&quot; basis. Fastic
                Tools makes no warranties, expressed or implied, and hereby disclaims and negates
                all other warranties including, without limitation, implied warranties or
                conditions of merchantability, fitness for a particular purpose, or
                non-infringement of intellectual property or other violation of rights.
              </p>
              <p className="mt-3">
                Further, Fastic Tools does not warrant or make any representations concerning the
                accuracy, likely results, or reliability of the use of the materials on its
                website or otherwise relating to such materials or on any sites linked to this
                site.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                5. Limitations
              </h2>
              <p>
                In no event shall Fastic Tools or its suppliers be liable for any damages
                (including, without limitation, damages for loss of data or profit, or due to
                business interruption) arising out of the use or inability to use the materials on
                Fastic Tools, even if Fastic Tools or an authorized representative has been
                notified orally or in writing of the possibility of such damage.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                6. Accuracy of Materials
              </h2>
              <p>
                The materials appearing on Fastic Tools could include technical, typographical, or
                photographic errors. Fastic Tools does not warrant that any of the materials on
                its website are accurate, complete, or current. Fastic Tools may make changes to
                the materials contained on its website at any time without notice.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                7. User Conduct
              </h2>
              <p>You agree not to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  Use the service for any illegal purpose or in violation of any local, state,
                  national, or international law
                </li>
                <li>
                  Violate or encourage others to violate the rights of third parties, including
                  intellectual property rights
                </li>
                <li>Post or transmit any harmful, threatening, or abusive content</li>
                <li>Attempt to interfere with, compromise, or harm the service</li>
                <li>Use automated scripts to collect information from the service</li>
                <li>Impersonate any person or entity or misrepresent your affiliation</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                8. Intellectual Property
              </h2>
              <p>
                The service and its original content, features, and functionality are owned by
                Fastic Tools and are protected by international copyright, trademark, patent,
                trade secret, and other intellectual property laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                9. Links to Third-Party Sites
              </h2>
              <p>
                Our service may contain links to third-party websites or services that are not
                owned or controlled by Fastic Tools. We have no control over and assume no
                responsibility for the content, privacy policies, or practices of any third-party
                websites or services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                10. Advertising
              </h2>
              <p>
                Fastic Tools may display advertisements from third parties, including Google
                AdSense. These advertisements are subject to the privacy policies of the respective
                advertising platforms. We do not control the content of these advertisements.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                11. Modifications to Terms
              </h2>
              <p>
                Fastic Tools may revise these terms of service at any time without notice. By
                using this website, you are agreeing to be bound by the then-current version of
                these terms of service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                12. Governing Law
              </h2>
              <p>
                These terms and conditions are governed by and construed in accordance with
                applicable laws, and you irrevocably submit to the exclusive jurisdiction of the
                courts in that location.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                13. Contact Information
              </h2>
              <p>
                If you have any questions about these Terms of Service, please contact us:
              </p>
              <div className="bg-gray-50 rounded-xl p-4 mt-3">
                <p>
                  <strong>Email:</strong>{" "}
                  <a
                    href="mailto:support@fastictools.com"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    support@fastictools.com
                  </a>
                </p>
              </div>
            </section>

            <div className="bg-blue-50 rounded-xl p-6 mt-8 border border-blue-100">
              <p className="text-blue-900 font-medium">
                By using Fastic Tools, you acknowledge that you have read and understood these
                Terms of Service and agree to be bound by them.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
