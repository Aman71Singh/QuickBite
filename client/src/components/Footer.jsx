import React from 'react';
import { ChefHat, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 transition-colors duration-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ChefHat size={28} className="text-brand" />
              <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">QuickBite</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Premium dining experiences delivered directly to your doorstep. Order fresh meals in minutes.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-900 dark:text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><a href="/" className="hover:text-brand transition-colors">Browse Restaurants</a></li>
              <li><a href="/profile" className="hover:text-brand transition-colors">My Profile</a></li>
              <li><a href="/profile" className="hover:text-brand transition-colors">Order History</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-900 dark:text-white mb-4">Cuisines</h3>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><span className="cursor-pointer hover:text-brand transition-colors">Italian Pizzas</span></li>
              <li><span className="cursor-pointer hover:text-brand transition-colors">Gourmet Burgers</span></li>
              <li><span className="cursor-pointer hover:text-brand transition-colors">Authentic Sushi</span></li>
              <li><span className="cursor-pointer hover:text-brand transition-colors">Traditional Indian</span></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-900 dark:text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
              <li className="flex items-center gap-2"><MapPin size={16} /> 123 Food Street, Los Angeles, CA</li>
              <li className="flex items-center gap-2"><Phone size={16} /> +1 (555) 019-2834</li>
              <li className="flex items-center gap-2"><Mail size={16} /> support@quickbite.com</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-100 dark:border-slate-800 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <p>&copy; {new Date().getFullYear()} QuickBite Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:underline cursor-pointer">Privacy Policy</span>
            <span className="hover:underline cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
