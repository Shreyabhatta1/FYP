import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { isAuthenticated, user } = useAuth();
  const { getTotalItems } = useCart();
  const navigate = useNavigate();
  const totalItems = getTotalItems();

  return (
    <nav className="bg-black text-white shadow-lg sticky top-0 z-50 border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
            </div>
            <div>
              <span className="text-2xl font-bold text-white">
                Foodie
              </span>
              <p className="text-xs text-gray-400 -mt-1">Delicious Delivery</p>
            </div>
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search restaurants, food..."
                className="w-full px-4 py-3 pl-12 bg-white border border-gray-300 rounded-xl text-black placeholder-gray-500 focus:ring-2 focus:ring-black focus:border-black outline-none transition-all"
              />
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-3">
            {/* Dashboard Link for Special Roles */}
            {isAuthenticated && user?.role && user.role !== 'customer' && (
              <button
                onClick={() => navigate(`/${user.role}`)}
                className="hidden md:block px-4 py-2 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-all font-semibold text-sm"
              >
                Dashboard
              </button>
            )}

            {/* My Orders Icon - Only for customers */}
            {isAuthenticated && (!user?.role || user.role === 'customer') && (
              <button
                onClick={() => navigate('/my-orders')}
                className="p-3 text-gray-300 hover:text-white hover:bg-gray-900 rounded-xl transition-all group"
                aria-label="My Orders"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </button>
            )}

            {/* Cart Icon - Only for customers */}
            {(!isAuthenticated || !user?.role || user.role === 'customer') && (
              <button
                onClick={() => navigate('/cart')}
                className="relative p-3 text-gray-300 hover:text-white hover:bg-gray-900 rounded-xl transition-all group"
                aria-label="Shopping cart"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-white text-black text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center ring-2 ring-black">
                    {totalItems}
                  </span>
                )}
              </button>
            )}

            {/* Profile */}
            {isAuthenticated ? (
              <Link
                to="/profile"
                className="flex items-center space-x-2 p-2 rounded-xl hover:bg-gray-900 transition-all group"
              >
                <div className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center ring-2 ring-gray-700 group-hover:ring-white transition-all">
                  <span className="text-black text-sm font-semibold">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="hidden sm:block text-left">
                  <span className="block text-sm font-medium text-white">{user?.name?.split(' ')[0] || 'User'}</span>
                  <span className="block text-xs text-gray-400">Profile</span>
                </div>
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-5 py-2.5 bg-white text-black rounded-xl font-semibold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Search Bar - Mobile */}
        <div className="md:hidden pb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search restaurants, food..."
              className="w-full px-4 py-3 pl-12 bg-white border border-gray-300 rounded-xl text-black placeholder-gray-500 focus:ring-2 focus:ring-black focus:border-black outline-none"
            />
            <svg
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
