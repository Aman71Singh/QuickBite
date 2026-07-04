import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock, Heart, Plus, Minus, ShoppingCart, MessageSquare, ShieldAlert } from 'lucide-react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { DetailSkeleton } from '../components/LoadingSkeleton';

export default function RestaurantDetails() {
  const { id } = useParams();
  const { user, toggleFavorite, isAuthenticated } = useContext(AuthContext);
  const { cartItems, addToCart, updateQuantity } = useContext(CartContext);

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        // Fetch restaurant & reviews
        const restRes = await api.get(`/restaurants/${id}`);
        if (restRes.data.success) {
          setRestaurant(restRes.data.data);
          setReviews(restRes.data.reviews || []);
        }

        // Fetch menu items
        const menuRes = await api.get(`/menu?restaurant=${id}`);
        if (menuRes.data.success) {
          setMenuItems(menuRes.data.data);
        }
      } catch (err) {
        console.error('Error fetching restaurant details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) return <DetailSkeleton />;
  if (!restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 text-center py-20 px-4">
        <ShieldAlert size={64} className="text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold">Restaurant Not Found</h2>
        <p className="text-gray-500 mt-2">The kitchen details could not be retrieved.</p>
        <Link to="/" className="mt-6 px-6 py-2.5 bg-brand text-white rounded-2xl font-semibold text-sm">
          Return Home
        </Link>
      </div>
    );
  }

  // Favorite toggle checking
  const isFavorite = user?.favorites?.some(favId => favId === restaurant._id || favId?._id === restaurant._id);

  // Group menu categories
  const categories = ['All', ...new Set(menuItems.map((item) => item.category))];

  // Filtered menu items
  const filteredMenuItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter((item) => item.category === selectedCategory);

  const getItemQuantityInCart = (itemId) => {
    const cartItem = cartItems.find((item) => item.menuItem._id === itemId || item.menuItem === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess(false);

    if (!comment.trim()) {
      setReviewError('Please write a review comment.');
      return;
    }

    try {
      const res = await api.post(`/restaurants/${restaurant._id}/reviews`, { rating, comment });
      if (res.data.success) {
        setReviewSuccess(true);
        setComment('');
        // Reload details to get new average rating and updated reviews list
        const restRes = await api.get(`/restaurants/${restaurant._id}`);
        if (restRes.data.success) {
          setRestaurant(restRes.data.data);
          setReviews(restRes.data.reviews || []);
        }
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    }
  };

  return (
    <div className="min-h-screen pb-16 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      
      {/* Hero Header Section */}
      <div className="relative h-64 md:h-80 w-full overflow-hidden">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover brightness-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full p-6 md:p-10 text-white">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
            
            {/* Meta Text */}
            <div className="space-y-3">
              <span className="bg-brand text-white px-3 py-1 rounded-full text-xs font-bold font-sans">
                {restaurant.cuisine.join(' • ')}
              </span>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">{restaurant.name}</h1>
              <p className="text-sm md:text-base text-gray-200 font-light max-w-2xl">{restaurant.description}</p>
              
              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs md:text-sm font-medium">
                <div className="flex items-center gap-1.5 text-amber-400">
                  <Star size={16} className="fill-amber-400" />
                  <span className="text-white">{restaurant.rating.toFixed(1)} ({restaurant.numReviews} Reviews)</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-300">
                  <Clock size={16} />
                  <span>{restaurant.deliveryTime} mins delivery</span>
                </div>
                <div className="text-gray-300">
                  <span>Min Order: </span>
                  <span className="font-bold text-white">${restaurant.minOrder}</span>
                </div>
              </div>
            </div>

            {/* Favorite Button */}
            {isAuthenticated && (
              <button
                onClick={() => toggleFavorite(restaurant._id)}
                className={`p-3 rounded-2xl backdrop-blur-md transition-all self-start md:self-auto border ${
                  isFavorite
                    ? 'bg-red-500 border-red-500 text-white'
                    : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                }`}
              >
                <Heart size={22} className={isFavorite ? 'fill-white' : ''} />
              </button>
            )}

          </div>
        </div>
      </div>

      {/* Categories & Menu Feed */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        
        {/* Scrollable Categories List */}
        <div className="flex gap-2 overflow-x-auto pb-3 border-b border-gray-100 dark:border-slate-800">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-2xl text-xs md:text-sm font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                  : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {filteredMenuItems.map((item) => {
            const qty = getItemQuantityInCart(item._id);
            return (
              <div
                key={item._id}
                className="bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800/50 hover:shadow-md transition-all flex gap-4"
              >
                {/* Food Image */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 md:w-28 md:h-28 rounded-2xl object-cover flex-shrink-0 bg-gray-100 dark:bg-slate-700"
                />
                {/* Details */}
                <div className="flex-1 flex flex-col justify-between py-0.5">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-base md:text-lg text-gray-900 dark:text-white leading-tight">
                        {item.name}
                      </h3>
                      <span className="font-extrabold text-sm md:text-base text-brand">${item.price.toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 uppercase tracking-wider font-semibold">
                      {item.category}
                    </p>
                    <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1 font-light leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-3">
                    {/* Stock status or stars */}
                    <div className="flex items-center gap-1 text-[11px] text-amber-500">
                      <Star size={12} className="fill-amber-500" />
                      <span>{item.rating.toFixed(1)}</span>
                    </div>

                    {/* Add to Cart Trigger */}
                    {qty > 0 ? (
                      <div className="flex items-center bg-brand text-white rounded-xl overflow-hidden shadow-sm shadow-brand/10">
                        <button
                          onClick={() => updateQuantity(item._id, qty - 1)}
                          className="px-2.5 py-1.5 hover:bg-brand-dark transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-2.5 text-xs font-bold font-sans">{qty}</span>
                        <button
                          onClick={() => updateQuantity(item._id, qty + 1)}
                          className="px-2.5 py-1.5 hover:bg-brand-dark transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(item, 1)}
                        disabled={!item.isAvailable}
                        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          item.isAvailable
                            ? 'bg-slate-900 hover:bg-brand text-white dark:bg-white dark:text-slate-900 dark:hover:bg-brand dark:hover:text-white shadow-sm'
                            : 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingCart size={12} />
                        <span>{item.isAvailable ? 'Add' : 'Sold Out'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Reviews Section & Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-16 border-t border-gray-100 dark:border-slate-800 pt-12">
          
          {/* Review writing form */}
          <div className="lg:col-span-1 space-y-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight">Customer Feedbacks</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Share your dining experience with others</p>
            </div>

            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-gray-100 dark:border-slate-800/50 shadow-sm space-y-4">
                
                {/* Rating selection */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="text-amber-400 transition-transform hover:scale-110"
                      >
                        <Star size={24} className={star <= rating ? 'fill-amber-400' : ''} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block">Your Review</label>
                  <textarea
                    id="review-comment-textarea"
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write a comment about the service, speed, food quality..."
                    className="w-full p-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-xs md:text-sm"
                  />
                </div>

                {reviewError && <p className="text-xs text-red-500 font-medium">{reviewError}</p>}
                {reviewSuccess && <p className="text-xs text-green-500 font-medium">Review submitted successfully!</p>}

                <button
                  id="review-submit-button"
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-brand text-white dark:bg-white dark:text-slate-900 dark:hover:bg-brand dark:hover:text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                >
                  Submit Review
                </button>
              </form>
            ) : (
              <div className="bg-gray-100 dark:bg-slate-800 p-5 rounded-3xl border border-gray-200 dark:border-slate-700 text-center py-6">
                <MessageSquare size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Please{' '}
                  <Link to="/login" className="text-brand font-bold hover:underline">
                    Login
                  </Link>{' '}
                  to write a review.
                </p>
              </div>
            )}
          </div>

          {/* Reviews list */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-bold">Recent Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 py-4 text-center">No reviews yet. Be the first to write a review!</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-gray-100 dark:border-slate-800/50 shadow-sm"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200">{rev.user.name}</h4>
                      <span className="text-[10px] text-gray-400">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex gap-1 text-amber-400 my-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          className={i < rev.rating ? 'fill-amber-400' : 'text-gray-300 dark:text-slate-600'}
                        />
                      ))}
                    </div>

                    <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-2 font-light">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
