import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#050608] text-gray-300 pt-16 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-6 pb-12">
        {/* Brand row */}
        <div className="flex flex-col items-center mb-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-red-500 text-3xl">🛏️</span>
            <span className="text-2xl font-semibold tracking-[0.25em] uppercase text-white">
              OCEAN VIEW
            </span>
          </div>
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
            Luxury Resort &amp; Restaurant
          </p>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-10">
          {/* Company Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-widest mb-4">COMPANY INFO</h3>
            <p className="text-sm leading-relaxed mb-6 text-gray-400">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse varius tellus vitae
              justo blandit ultrices.
            </p>
            <h4 className="text-sm font-semibold text-gray-400 tracking-widest mb-3">WE ACCEPT</h4>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded bg-white text-gray-900 text-[11px] font-semibold shadow">VISA</span>
              <span className="px-3 py-1 rounded bg-white text-gray-900 text-[11px] font-semibold shadow">MasterCard</span>
              <span className="px-3 py-1 rounded bg-white text-gray-900 text-[11px] font-semibold shadow">AmEx</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-widest mb-4">QUICK LINKS</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white transition">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition">About</Link></li>
              <li><Link to="/menu" className="hover:text-white transition">Rooms</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Testimonials</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition">Gallery</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Services</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact</Link></li>
            </ul>
          </div>

          {/* Rooms */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-widest mb-4">ROOMS</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Single Rooms</li>
              <li>Double Rooms</li>
              <li>Studio Rooms</li>
              <li>King Size Rooms</li>
              <li>Presidential Suites</li>
              <li>Luxury Kings Rooms</li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-widest mb-4">CONTACT INFO</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <span className="font-semibold text-gray-200">Tel:</span>
                <span className="ml-2">+1 (234) 567-8900</span>
              </li>
              <li>
                <span className="font-semibold text-gray-200">Email:</span>
                <a href="mailto:info@oceanviewrestaurant.com" className="ml-2 hover:text-white transition">
                  info@oceanviewrestaurant.com
                </a>
              </li>
              <li>
                <span className="font-semibold text-gray-200">Address:</span>
                <span className="ml-2">445 Ocean View Road, Coastal City</span>
              </li>
            </ul>
            {/* Social Icons */}
            <div className="mt-6 flex items-center gap-4 text-lg">
              <a href="#" className="hover:text-white transition">📘</a>
              <a href="#" className="hover:text-white transition">📷</a>
              <a href="#" className="hover:text-white transition">🐦</a>
              <a href="#" className="hover:text-white transition">🔗</a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-4 mt-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-gray-500">
          <p>
            Copyright &copy; 2024. Made with <span className="text-red-500">♥</span>. All Rights Reserved. Ocean View Resort.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-white transition">Accommodations</a>
            <a href="#" className="hover:text-white transition">Book Now</a>
            <a href="#" className="hover:text-white transition">Terms &amp; Conditions</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

