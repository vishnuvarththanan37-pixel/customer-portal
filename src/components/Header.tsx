import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Header() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-dark text-white">
      {/* Top Header Bar */}
      <div className="bg-dark/95 border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center justify-between text-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-gray-300 hover:text-white transition">
              <span className="text-base">✉️</span>
              <span>info@oceanviewrestaurant.com</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300 hover:text-white transition">
              <span className="text-base">📞</span>
              <span>+1 (234) 567-8900</span>
            </div>
          </div>
          <div className="flex items-center gap-5">
            {user ? (
              <>
                <span className="text-gray-300 text-sm">👤 {user.name}</span>
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 text-gray-300 hover:text-white transition text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="flex items-center gap-1.5 text-gray-300 hover:text-white transition text-sm">
                  <span>👤</span><span>Login</span>
                </Link>
                <Link to="/register" className="flex items-center gap-1.5 text-gray-300 hover:text-white transition text-sm">
                  <span>✏️</span><span>Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="bg-dark/95 backdrop-blur-md sticky top-0 z-30 border-b border-gray-700/50 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-xl hover:opacity-90 transition">
            <span className="text-primary text-2xl">🛏️</span>
            <span className="text-white tracking-wide">OCEAN VIEW</span>
          </Link>
          <div className="flex items-center gap-8">
            <Link to="/" className={`text-sm font-medium transition ${isActive('/') ? 'text-primary' : 'text-gray-300 hover:text-white'}`}>
              Home
            </Link>
            <Link to="/about" className={`text-sm font-medium transition ${isActive('/about') ? 'text-primary' : 'text-gray-300 hover:text-white'}`}>
              About
            </Link>
            <Link to="/gallery" className={`text-sm font-medium transition ${isActive('/gallery') ? 'text-primary' : 'text-gray-300 hover:text-white'}`}>
              Gallery
            </Link>
            <Link to="/contact" className={`text-sm font-medium transition ${isActive('/contact') ? 'text-primary' : 'text-gray-300 hover:text-white'}`}>
              Contact
            </Link>
            <Link to="/reservations/add" className="px-5 py-2 bg-primary hover:bg-primary/90 text-white font-semibold text-sm transition shadow-lg">
              BOOK NOW
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}

