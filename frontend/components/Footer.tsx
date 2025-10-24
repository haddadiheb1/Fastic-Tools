import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white/80 backdrop-blur-sm mt-auto">
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6">
          {/* Copyright */}
          <div className="text-center md:text-left">
            <p className="text-gray-600 text-sm">
              © 2025 Fastic Tools. All rights reserved.
            </p>
          </div>
          
          {/* Navigation Links */}
          <div className="flex flex-wrap justify-center md:justify-end gap-3 md:gap-6">
            <Link
              href="/about"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors duration-200 px-2 py-1 rounded hover:bg-gray-50"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors duration-200 px-2 py-1 rounded hover:bg-gray-50"
            >
              Contact
            </Link>
            <Link
              href="/privacy-policy"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors duration-200 px-2 py-1 rounded hover:bg-gray-50"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-of-service"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors duration-200 px-2 py-1 rounded hover:bg-gray-50"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}