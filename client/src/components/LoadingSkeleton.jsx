import React from 'react';

export function RestaurantSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-md border border-gray-100 dark:border-slate-700/50">
          <div className="skeleton-loading h-48 w-full"></div>
          <div className="p-5 space-y-3">
            <div className="flex justify-between items-center">
              <div className="skeleton-loading h-5 w-2/3 rounded-md"></div>
              <div className="skeleton-loading h-5 w-10 rounded-md"></div>
            </div>
            <div className="skeleton-loading h-4 w-full rounded-md"></div>
            <div className="skeleton-loading h-4 w-1/2 rounded-md"></div>
            <div className="pt-2 flex justify-between items-center border-t border-gray-100 dark:border-slate-700/50">
              <div className="skeleton-loading h-4 w-20 rounded-md"></div>
              <div className="skeleton-loading h-4 w-24 rounded-md"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MenuSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700/50 flex gap-4">
          <div className="skeleton-loading h-24 w-24 rounded-2xl flex-shrink-0"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="skeleton-loading h-5 w-2/3 rounded-md"></div>
            <div className="skeleton-loading h-4 w-full rounded-md"></div>
            <div className="skeleton-loading h-4 w-1/3 rounded-md"></div>
            <div className="pt-1 flex justify-between items-center">
              <div className="skeleton-loading h-5 w-16 rounded-md"></div>
              <div className="skeleton-loading h-8 w-24 rounded-xl"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="skeleton-loading h-64 md:h-80 w-full rounded-3xl"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-slate-700 w-1/3 rounded-md"></div>
        <div className="h-4 bg-gray-200 dark:bg-slate-700 w-2/3 rounded-md"></div>
        <div className="grid grid-cols-4 gap-4 pt-4">
          <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded-md"></div>
          <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded-md"></div>
          <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded-md"></div>
        </div>
      </div>
    </div>
  );
}
