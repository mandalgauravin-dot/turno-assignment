import { Link, useLocation } from 'react-router-dom';
import { Car, Heart, BarChart3, ShoppingBag, PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const navItems = [
  { to: '/', label: 'Catalog', icon: Car },
  { to: '/bookmarks', label: 'Wishlist', icon: Heart },
  { to: '/bookings', label: 'My Bookings', icon: ShoppingBag },
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { to: '/admin', label: 'Add Vehicle', icon: PlusCircle },
];

export default function Navbar() {
  const location = useLocation();
  const { bookmarks } = useApp();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">
              Turno<span className="text-indigo-600">Motors</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                  {to === '/bookmarks' && bookmarks.length > 0 && (
                    <span className="ml-1 bg-indigo-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                      {bookmarks.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="md:hidden flex items-center gap-2">
            {navItems.map(({ to, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`p-2 rounded-lg transition-colors ${
                    active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
