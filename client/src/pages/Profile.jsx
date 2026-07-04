import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, MapPin, ShoppingBag, Heart, Phone, Mail, ChevronRight, Star, Clock, AlertCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

export default function Profile() {
  const { user, updateProfile, addAddress, removeAddress } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // orders, favorites, settings

  // Profile Edit State
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Address State
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [addressError, setAddressError] = useState('');

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditPhone(user.phone || '');
    }
  }, [user]);

  // Load Order History
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/my-orders');
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoadingOrders(false);
      }
    };
    fetchOrders();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess(false);
    setProfileError('');

    if (!editName) {
      setProfileError('Name cannot be blank.');
      return;
    }

    const res = await updateProfile(editName, editPhone);
    if (res.success) {
      setProfileSuccess(true);
    } else {
      setProfileError(res.message);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddressError('');

    if (!street || !city || !zip) {
      setAddressError('Please fill in street, city, and zip.');
      return;
    }

    const res = await addAddress({ street, city, state, zip });
    if (res.success) {
      setStreet('');
      setCity('');
      setState('');
      setZip('');
    } else {
      setAddressError(res.message);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors duration-200 font-sans">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Profile Header Grid */}
        <div className="bg-white dark:bg-slate-800 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800/50 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 mb-8">
          <div className="h-20 w-20 bg-brand/10 text-brand rounded-[28px] flex items-center justify-center font-bold text-2xl uppercase">
            {user?.name?.charAt(0)}
          </div>
          <div className="flex-1 text-center sm:text-left space-y-1">
            <h1 className="text-2xl font-extrabold">{user?.name}</h1>
            <p className="text-sm text-gray-400 dark:text-gray-500 flex items-center justify-center sm:justify-start gap-1.5 font-medium">
              <Mail size={14} />
              <span>{user?.email}</span>
            </p>
            {user?.phone && (
              <p className="text-sm text-gray-400 dark:text-gray-500 flex items-center justify-center sm:justify-start gap-1.5 font-medium">
                <Phone size={14} />
                <span>{user.phone}</span>
              </p>
            )}
          </div>
          <span className="px-4 py-1.5 bg-brand/15 text-brand font-bold rounded-full text-xs uppercase tracking-wider">
            {user?.role} Profile
          </span>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-gray-200 dark:border-slate-800 gap-6 mb-8">
          {[
            { id: 'orders', label: 'Order History', icon: <ShoppingBag size={18} /> },
            { id: 'favorites', label: 'My Favorites', icon: <Heart size={18} /> },
            { id: 'settings', label: 'Account Settings', icon: <User size={18} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-4 text-sm font-semibold transition-all relative ${
                activeTab === tab.id
                  ? 'text-brand'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-brand rounded-full"></div>
              )}
            </button>
          ))}
        </div>

        {/* Tab Views */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Panel (Left 2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* TAB: Orders list */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold tracking-tight">Recent Orders</h2>
                
                {loadingOrders ? (
                  <div className="text-center py-10 text-sm text-gray-500">Loading order history...</div>
                ) : orders.length === 0 ? (
                  <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl text-center border border-gray-100 dark:border-slate-800">
                    <ShoppingBag size={40} className="mx-auto text-gray-300 mb-2" />
                    <h3 className="font-bold">No orders placed yet</h3>
                    <p className="text-xs text-gray-400 mt-1">Ready to order? Browse our favorite restaurants!</p>
                    <Link to="/" className="mt-4 inline-block px-5 py-2 bg-brand text-white rounded-xl text-xs font-semibold">
                      Explore Restaurants
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <div
                        key={ord._id}
                        className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-gray-100 dark:border-slate-800/50 shadow-sm flex flex-col md:flex-row justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-gray-400">#{ord._id.substring(ord._id.length - 6)}</span>
                            <span className="text-[10px] text-gray-400 font-medium">| {new Date(ord.createdAt).toLocaleDateString()}</span>
                          </div>
                          <h4 className="font-bold text-gray-800 dark:text-gray-200">{ord.restaurant?.name || 'Restaurant'}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-sm">
                            {ord.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                          </p>
                          <div className="pt-1 flex items-center gap-3">
                            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                              ord.status === 'Delivered'
                                ? 'bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400'
                                : ord.status === 'Cancelled'
                                ? 'bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400'
                                : 'bg-orange-100 dark:bg-orange-950 text-brand'
                            }`}>
                              {ord.status}
                            </span>
                            <span className="text-xs font-extrabold text-brand">${ord.totalAmount.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="self-end md:self-center">
                          <Link
                            to={`/orders/${ord._id}`}
                            className="px-4 py-2 border border-gray-200 dark:border-slate-700 hover:border-brand rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                          >
                            Track Order <ChevronRight size={14} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: Favorites Grid */}
            {activeTab === 'favorites' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold tracking-tight">Your Favorite Restaurants</h2>
                
                {user?.favorites?.length === 0 ? (
                  <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl text-center border border-gray-100 dark:border-slate-800">
                    <Heart size={40} className="mx-auto text-gray-300 mb-2" />
                    <h3 className="font-bold">No favorites added</h3>
                    <p className="text-xs text-gray-400 mt-1">Tap the heart icon on any restaurant's page to save it here.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {user?.favorites?.map((fav) => (
                      <Link
                        key={fav._id}
                        to={`/restaurants/${fav._id}`}
                        className="group bg-white dark:bg-slate-800 p-4 rounded-3xl border border-gray-100 dark:border-slate-800/50 hover:shadow-md transition-all flex gap-3"
                      >
                        <img
                          src={fav.image}
                          alt={fav.name}
                          className="w-16 h-16 rounded-2xl object-cover flex-shrink-0 bg-gray-50"
                        />
                        <div className="flex-1 min-w-0 py-0.5 space-y-1">
                          <h4 className="font-bold text-sm truncate group-hover:text-brand transition-colors">{fav.name}</h4>
                          <div className="flex items-center gap-1 text-[10px] text-amber-500 font-bold">
                            <Star size={12} className="fill-amber-500" />
                            <span>{fav.rating?.toFixed(1)}</span>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-gray-400">
                            <Clock size={12} />
                            <span>{fav.deliveryTime} mins</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: Settings Profile Form */}
            {activeTab === 'settings' && (
              <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-[32px] border border-gray-100 dark:border-slate-800/50 shadow-sm space-y-6">
                <h2 className="text-lg font-bold">Update Profile Info</h2>
                
                {profileSuccess && <p className="text-xs text-green-500 font-medium">Profile details updated successfully!</p>}
                {profileError && <p className="text-xs text-red-500 font-medium">{profileError}</p>}

                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Full Name</label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-brand"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Phone Number</label>
                      <input
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-brand"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-brand text-white rounded-xl text-xs font-semibold hover:bg-brand-dark transition-all"
                  >
                    Save Profile changes
                  </button>
                </form>
              </div>
            )}

          </div>

          {/* Sidebar Addresses Manager (Right 1 Column) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-gray-100 dark:border-slate-800/50 shadow-sm space-y-5">
              <h2 className="text-base font-bold flex items-center gap-2 border-b border-gray-100 dark:border-slate-700 pb-3">
                <MapPin size={18} className="text-brand" />
                Delivery Addresses
              </h2>

              {/* Address lists */}
              <div className="space-y-3">
                {user?.addresses?.length === 0 ? (
                  <p className="text-xs text-gray-400">No saved addresses.</p>
                ) : (
                  user?.addresses?.map((addr) => (
                    <div key={addr._id} className="p-3 bg-gray-50 dark:bg-slate-900/50 rounded-2xl text-xs border border-gray-100 dark:border-slate-800/50">
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-bold text-gray-800 dark:text-gray-200">{addr.street}</span>
                        <button
                          onClick={() => removeAddress(addr._id)}
                          className="text-[10px] text-gray-400 hover:text-red-500 font-semibold"
                        >
                          Delete
                        </button>
                      </div>
                      <p className="text-gray-400 mt-1">{addr.city}, {addr.state} {addr.zip}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Address Form */}
              <form onSubmit={handleAddAddress} className="border-t border-gray-150 dark:border-slate-700 pt-4 space-y-3">
                <h3 className="font-bold text-xs">Add New Location</h3>
                
                {addressError && <p className="text-[10px] text-red-500 font-medium">{addressError}</p>}

                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Street (e.g. 123 Main St)"
                    className="w-full px-3 py-1.5 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full px-3 py-1.5 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="Zip"
                    className="w-full px-3 py-1.5 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-slate-900 hover:bg-brand text-white dark:bg-white dark:text-slate-900 dark:hover:bg-brand dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Add Address
                </button>
              </form>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
