export default function HomeFooter() {
  return (
    <footer className="bg-gray-900 text-gray-300 border-t-4 border-green-600">
      <div className="max-w-11/12 mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {/* About */}
          <div>
            <h3 className="text-white font-semibold mb-4">About Us</h3>
            <p className="text-sm text-gray-400">
              A comprehensive platform for peer-reviewed academic publishing and research collaboration.
            </p>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-white font-semibold mb-4">Policies</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-green-600 transition">
                  Publication Ethics
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-green-600 transition">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-green-600 transition">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold mb-4">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-green-600 transition">
                  Author Guidelines
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-green-600 transition">
                  Editorial Board
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-green-600 transition">
                  Reviewer Information
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li>Email: info@journalpublishing.com</li>
              <li>Phone: +1 (555) 123-4567</li>
              <li>
                <a href="#" className="hover:text-green-600 transition">
                  Contact Form
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">
              © 2024 Journal Management System. All rights reserved.
            </p>
            <div className="flex gap-4 text-sm">
              <a href="#" className="hover:text-green-600 transition">
                Twitter
              </a>
              <a href="#" className="hover:text-green-600 transition">
                LinkedIn
              </a>
              <a href="#" className="hover:text-green-600 transition">
                Facebook
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
