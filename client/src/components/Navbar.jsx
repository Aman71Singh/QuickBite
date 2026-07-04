import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChefHat, ShoppingCart, User, LogOut, Bell, LayoutDashboard, Menu, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { SocketContext } from '../context/SocketContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ onCartToggle }) {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const { totalItemsCount } = useContext(CartContext);
  const { notifications, removeNotification } = useContext(SocketContext);
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="p-2 bg-brand/10 text-brand rounded-2xl">
              <ChefHat size={24} className="text-brand" />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white font-sans">
              QuickBite
            </span>
          </Link>

          {/* Desktop Navigation links */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-brand dark:hover:text-brand transition-colors">
              Browse
            </Link>

            <ThemeToggle />

            {/* Notification Bell */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  id="navbar-notification-bell"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 rounded-xl text-gray-500 hover:text-brand dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors relative"
                >
                  <Bell size={20} />
                  {notifications.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 p-2 z-50">
                    <div className="flex justify-between items-center px-3 py-2 border-b border-gray-100 dark:border-slate-700">
                      <h4 className="font-semibold text-xs text-gray-400 uppercase tracking-wider">Alerts</h4>
                      {notifications.length > 0 && (
                        <span className="text-[10px] bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-bold">
                          {notifications.length} New
                        </span>
                      )}
                    </div>
                    <div className="max-h-60 overflow-y-auto mt-2 space-y-1">
                      {notifications.length === 0 ? (
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No recent updates</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="p-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-xl flex justify-between gap-2 text-xs">
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-200">{n.text}</p>
                              <Link to={`/orders/${n.orderId}`} onClick={() => setShowNotifications(false)} className="text-[10px] text-brand hover:underline font-semibold mt-1 inline-block">
                                View tracking &rarr;
                              </Link>
                            </div>
                            <button onClick={() => removeNotification(n.id)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 self-start">
                              <X size={14} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Shopping Cart button */}
            <button
              id="navbar-cart-button"
              onClick={onCartToggle}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium text-sm rounded-2xl hover:bg-brand dark:hover:bg-brand dark:hover:text-white transition-all shadow-sm"
            >
              <ShoppingCart size={18} />
              <span>Cart</span>
              {totalItemsCount > 0 && (
                <span className="bg-brand text-white dark:bg-slate-900 dark:text-white px-2 py-0.5 rounded-full text-xs font-bold font-sans">
                  {totalItemsCount}
                </span>
              )}
            </button>

            {/* Auth Dropdowns / Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="p-2 text-gray-500 dark:text-gray-300 hover:text-brand hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                    title="Admin Dashboard"
                  >
                    <LayoutDashboard size={20} />
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-sm font-medium text-gray-700 dark:text-gray-200"
                >
                  <User size={18} className="text-gray-400" />
                  <span className="max-w-[100px] truncate">{user.name}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-brand transition-colors">
                  Login
                </Link>
                <Link to="/register" className="px-4 py-2 bg-brand text-white font-medium text-sm rounded-2xl hover:bg-brand-dark transition-all">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu trigger */}
          <div className="flex items-center md:hidden gap-3">
            <button
              onClick={onCartToggle}
              className="p-2 text-gray-500 dark:text-gray-300 hover:text-brand relative"
            >
              <ShoppingCart size={22} />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {totalItemsCount}
                </span>
              )}
            </button>
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-500 dark:text-gray-300 hover:text-brand"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors py-4 px-6 space-y-4">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block text-base font-semibold text-gray-700 dark:text-gray-200">
            Browse Restaurants
          </Link>
          
          {isAuthenticated ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-base font-semibold text-gray-700 dark:text-gray-200">
                  <LayoutDashboard size={18} /> Admin Dashboard
                </Link>
              )}
              <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-base font-semibold text-gray-700 dark:text-gray-200">
                <User size={18} /> Profile ({user.name})
              </Link>
              <button
                onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                className="flex items-center gap-2 w-full text-left text-base font-semibold text-red-500"
              >
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <div className="flex gap-4">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-700 dark:text-gray-200 text-sm font-semibold">
                Login
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 bg-brand text-white rounded-xl text-sm font-semibold">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
