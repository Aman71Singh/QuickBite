import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Clock, ArrowUpDown, Filter, ChevronRight } from 'lucide-react';
import api from '../utils/api';
import { RestaurantSkeleton } from '../components/LoadingSkeleton';

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/menu/categories');
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Load restaurants on criteria change
  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      try {
        let url = `/restaurants?sort=${sort}&page=${currentPage}&limit=8`;
        if (search) url += `&search=${search}`;
        if (selectedCategory) url += `&cuisine=${selectedCategory}`;

        const res = await api.get(url);
        if (res.data.success) {
          setRestaurants(res.data.data);
          setTotalPages(res.data.totalPages);
        }
      } catch (err) {
        console.error('Error fetching restaurants:', err);
      } finally {
        setLoading(false);
      }
    };

    // Debounce search slightly
    const timer = setTimeout(() => {
      fetchRestaurants();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, selectedCategory, sort, currentPage]);

  const handleCategoryClick = (categoryName) => {
    setSelectedCategory((prev) => (prev === categoryName ? '' : categoryName));
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen pb-16 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-b-[40px] shadow-lg py-16 md:py-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Delicious Food, <br />
            <span className="text-amber-200">Delivered Right To You</span>
          </h1>
          <p className="text-base md:text-xl text-orange-50/90 max-w-2xl mx-auto font-light">
            Search from the finest local restaurants and enjoy freshly prepared hot meals in the comfort of your home.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto mt-8">
            <div className="flex items-center bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-3xl overflow-hidden shadow-xl p-1 border border-white/20">
              <div className="pl-4 text-gray-400">
                <Search size={22} />
              </div>
              <input
                id="restaurant-search-input"
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Search restaurants, cuisines, dishes..."
                className="w-full px-4 py-3 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none text-sm md:text-base"
              />
              <button className="bg-brand hover:bg-brand-dark text-white px-6 py-2.5 rounded-2xl text-sm font-semibold transition-all mr-1">
                Find
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">In the mood for?</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Browse categories and find popular cuisines</p>
          </div>
        </div>

        {/* Categories List */}
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat._id}
                onClick={() => handleCategoryClick(cat.name)}
                className={`flex-shrink-0 snap-start flex flex-col items-center p-3 w-24 md:w-28 rounded-3xl border transition-all duration-200 ${
                  isSelected
                    ? 'border-brand bg-brand/5 dark:bg-brand/10 text-brand font-bold shadow-md shadow-brand/10'
                    : 'border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-800 hover:border-gray-300 dark:hover:border-slate-700 hover:shadow-md'
                }`}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-12 h-12 md:w-14 md:h-14 rounded-2xl object-cover mb-2"
                />
                <span className="text-xs md:text-sm font-medium">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Restaurants Feed Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {/* Filters and Sort Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b border-gray-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Popular Restaurants</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {restaurants.length} kitchens ready to serve you
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <ArrowUpDown size={16} />
              <span>Sort:</span>
            </div>
            <select
              id="sort-select-input"
              value={sort}
              onChange={(e) => { setSort(e.target.value); setCurrentPage(1); }}
              className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-sm font-medium rounded-xl px-3 py-2 focus:outline-none focus:border-brand transition-colors cursor-pointer"
            >
              <option value="-createdAt">Newest Additions</option>
              <option value="-rating">Top Rated</option>
              <option value="deliveryTime">Fastest Delivery</option>
              <option value="minOrder">Lowest Min Order</option>
              <option value="name">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Loading / Results display */}
        {loading ? (
          <RestaurantSkeleton count={8} />
        ) : restaurants.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
            <Filter size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">No restaurants match criteria</h3>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters, search keywords, or selecting a different category.</p>
            <button
              onClick={() => { setSearch(''); setSelectedCategory(''); setSort('-createdAt'); }}
              className="mt-6 px-5 py-2.5 bg-brand text-white text-sm font-semibold rounded-2xl hover:bg-brand-dark transition-all"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {restaurants.map((restaurant) => (
              <Link
                key={restaurant._id}
                to={`/restaurants/${restaurant._id}`}
                className="group bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-slate-800/50 hover:shadow-xl hover:border-gray-200 dark:hover:border-slate-700 transition-all duration-300 flex flex-col h-full"
              >
                {/* Visual Cover */}
                <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-slate-700">
                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-xl text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1 shadow-sm">
                    <Star size={14} className="text-amber-500 fill-amber-500" />
                    <span>{restaurant.rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg leading-tight group-hover:text-brand transition-colors text-gray-900 dark:text-white">
                      {restaurant.name}
                    </h3>
                    <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                      {restaurant.cuisine.join(', ')}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 pt-1 font-light">
                      {restaurant.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-gray-100 dark:border-slate-700/50 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 font-medium">
                    <div className="flex items-center gap-1.5">
                      <Clock size={14} />
                      <span>{restaurant.deliveryTime} mins</span>
                    </div>
                    <div>
                      <span>Min Order: </span>
                      <span className="font-bold text-gray-800 dark:text-gray-200">${restaurant.minOrder}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination Section */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-12">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-sm font-semibold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              Prev
            </button>
            <span className="text-sm font-bold text-gray-500 px-4">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-sm font-semibold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </section>

    </div>
  );
}
