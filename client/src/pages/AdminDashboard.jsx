import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ShoppingBag, Store, Users, DollarSign, Edit, Plus, Trash2, CheckCircle, Clock } from 'lucide-react';
import api from '../utils/api';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, orders, restaurants, menu
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states for creating Restaurant
  const [restName, setRestName] = useState('');
  const [restDesc, setRestDesc] = useState('');
  const [restCuisines, setRestCuisines] = useState('');
  const [restStreet, setRestStreet] = useState('');
  const [restCity, setRestCity] = useState('');
  const [restZip, setRestZip] = useState('');
  const [restMinOrder, setRestMinOrder] = useState('15');
  const [restDeliveryTime, setRestDeliveryTime] = useState('30');
  const [restImage, setRestImage] = useState('');

  // Form states for creating Menu Item
  const [menuRestId, setMenuRestId] = useState('');
  const [menuName, setMenuName] = useState('');
  const [menuDesc, setMenuDesc] = useState('');
  const [menuPrice, setMenuPrice] = useState('');
  const [menuCat, setMenuCat] = useState('');
  const [menuImg, setMenuImg] = useState('');

  const [formMsg, setFormMsg] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    setLoading(true);
    setFormMsg('');
    try {
      if (activeTab === 'analytics') {
        const res = await api.get('/admin/stats');
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } else if (activeTab === 'orders') {
        const res = await api.get('/orders');
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } else if (activeTab === 'restaurants') {
        const res = await api.get('/restaurants');
        if (res.data.success) {
          setRestaurants(res.data.data);
        }
      } else if (activeTab === 'menu') {
        const resRest = await api.get('/restaurants');
        const resCat = await api.get('/menu/categories');
        const resMenu = await api.get('/menu');
        
        if (resRest.data.success) setRestaurants(resRest.data.data);
        if (resCat.data.success) setCategories(resCat.data.data);
        if (resMenu.data.success) setMenuItems(resMenu.data.data);

        if (resRest.data.data.length > 0) setMenuRestId(resRest.data.data[0]._id);
        if (resCat.data.data.length > 0) setMenuCat(resCat.data.data[0].name);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        // Update local list
        setOrders(prev =>
          prev.map(ord => ord._id === orderId ? { ...ord, status: newStatus } : ord)
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePaymentStatus = async (orderId, newPayStatus) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, { paymentStatus: newPayStatus });
      if (res.data.success) {
        setOrders(prev =>
          prev.map(ord => ord._id === orderId ? { ...ord, paymentStatus: newPayStatus } : ord)
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    setFormMsg('');
    try {
      const payload = {
        name: restName,
        description: restDesc,
        cuisine: restCuisines,
        image: restImage || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60',
        address: { street: restStreet, city: restCity, zip: restZip },
        deliveryTime: parseInt(restDeliveryTime),
        minOrder: parseFloat(restMinOrder),
      };

      const res = await api.post('/restaurants', payload);
      if (res.data.success) {
        setFormMsg('Restaurant created successfully!');
        setRestName('');
        setRestDesc('');
        setRestCuisines('');
        setRestStreet('');
        setRestCity('');
        setRestZip('');
        fetchAdminData();
      }
    } catch (err) {
      setFormMsg('Failed to create restaurant.');
    }
  };

  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm('Delete this restaurant? All reviews will also be deleted.')) return;
    try {
      const res = await api.delete(`/restaurants/${id}`);
      if (res.data.success) {
        setRestaurants(prev => prev.filter(r => r._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateMenuItem = async (e) => {
    e.preventDefault();
    setFormMsg('');
    try {
      const payload = {
        restaurant: menuRestId,
        name: menuName,
        description: menuDesc,
        price: parseFloat(menuPrice),
        category: menuCat,
        image: menuImg || 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=500&auto=format&fit=crop&q=60',
      };

      const res = await api.post('/menu', payload);
      if (res.data.success) {
        setFormMsg('Menu item created successfully!');
        setMenuName('');
        setMenuDesc('');
        setMenuPrice('');
        setMenuImg('');
        fetchAdminData();
      }
    } catch (err) {
      setFormMsg('Failed to create menu item.');
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (!window.confirm('Delete this food item?')) return;
    try {
      const res = await api.delete(`/menu/${id}`);
      if (res.data.success) {
        setMenuItems(prev => prev.filter(m => m._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors duration-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold flex items-center gap-2">
            <LayoutDashboard className="text-brand" size={28} />
            Store Management Portal
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Admin control center for operations, orders, and culinary listings</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-200 dark:border-slate-800 pb-3">
          {[
            { id: 'analytics', label: 'Overview Analytics', icon: <LayoutDashboard size={16} /> },
            { id: 'orders', label: 'Live Order Manager', icon: <ShoppingBag size={16} /> },
            { id: 'restaurants', label: 'Restaurants Manager', icon: <Store size={16} /> },
            { id: 'menu', label: 'Menus Manager', icon: <Plus size={16} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-2xl transition-all ${
                activeTab === tab.id
                  ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                  : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* View Contents */}
        {loading ? (
          <div className="text-center py-20 text-sm text-gray-500 font-medium animate-pulse">Querying store records...</div>
        ) : (
          <>
            
            {/* VIEW: Analytics */}
            {activeTab === 'analytics' && stats && (
              <div className="space-y-8">
                {/* KPIs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                  {[
                    { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: <DollarSign size={22} />, color: 'bg-green-500/10 text-green-500' },
                    { label: 'Total Orders', value: stats.totalOrders, icon: <ShoppingBag size={22} />, color: 'bg-blue-500/10 text-blue-500' },
                    { label: 'Kitchens Active', value: stats.totalRestaurants, icon: <Store size={22} />, color: 'bg-brand/10 text-brand' },
                    { label: 'Food Items', value: stats.totalMenuItems, icon: <Plus size={22} />, color: 'bg-purple-500/10 text-purple-500' },
                    { label: 'Users Registered', value: stats.totalUsers, icon: <Users size={22} />, color: 'bg-amber-500/10 text-amber-500' },
                  ].map((kpi, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-gray-100 dark:border-slate-800/50 shadow-sm flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{kpi.label}</span>
                        <p className="text-xl font-black">{kpi.value}</p>
                      </div>
                      <div className={`p-3 rounded-2xl ${kpi.color}`}>{kpi.icon}</div>
                    </div>
                  ))}
                </div>

                {/* Status counts legend */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-gray-100 dark:border-slate-800/50 shadow-sm">
                  <h3 className="font-bold text-base mb-4">Orders Status Summary</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {Object.entries(stats.statusCounts).map(([statusName, count]) => (
                      <div key={statusName} className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl border border-gray-150 dark:border-slate-800 text-center">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">{statusName}</span>
                        <span className="text-2xl font-black text-slate-800 dark:text-gray-200 mt-2 block">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* VIEW: Live Order Manager */}
            {activeTab === 'orders' && (
              <div className="bg-white dark:bg-slate-800 rounded-[32px] border border-gray-100 dark:border-slate-800/50 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 flex justify-between items-center">
                  <h3 className="font-bold text-base">Real-time Order Register</h3>
                  <span className="text-[10px] bg-brand/10 text-brand px-2 py-0.5 rounded-full font-bold uppercase">Socket.io Hooked</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-slate-700 text-[10px] font-bold text-gray-400 uppercase bg-gray-50/50 dark:bg-slate-800/20">
                        <th className="py-4 px-6">ID</th>
                        <th className="py-4 px-6">Customer</th>
                        <th className="py-4 px-6">Kitchen Origin</th>
                        <th className="py-4 px-6">Total Paid</th>
                        <th className="py-4 px-6">Payment</th>
                        <th className="py-4 px-6">Delivery Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700 text-xs md:text-sm">
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-gray-500">No orders registered in system.</td>
                        </tr>
                      ) : (
                        orders.map((ord) => (
                          <tr key={ord._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/20 transition-colors">
                            <td className="py-4 px-6 font-mono font-bold text-gray-400">#{ord._id.substring(ord._id.length - 6)}</td>
                            <td className="py-4 px-6">
                              <p className="font-bold">{ord.user?.name || 'Customer'}</p>
                              <p className="text-[10px] text-gray-400">{ord.user?.email}</p>
                            </td>
                            <td className="py-4 px-6 font-medium text-gray-700 dark:text-gray-200">{ord.restaurant?.name || 'Restaurant'}</td>
                            <td className="py-4 px-6 font-extrabold text-brand">${ord.totalAmount.toFixed(2)}</td>
                            <td className="py-4 px-6">
                              <select
                                value={ord.paymentStatus}
                                onChange={(e) => handleUpdatePaymentStatus(ord._id, e.target.value)}
                                className={`px-2 py-1 rounded-lg border text-xs font-bold cursor-pointer focus:outline-none ${
                                  ord.paymentStatus === 'Paid'
                                    ? 'bg-green-50 border-green-200 text-green-600'
                                    : 'bg-amber-50 border-amber-200 text-amber-600'
                                }`}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Paid">Paid</option>
                                <option value="Failed">Failed</option>
                              </select>
                            </td>
                            <td className="py-4 px-6">
                              <select
                                value={ord.status}
                                onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value)}
                                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold focus:outline-none cursor-pointer"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Preparing">Preparing</option>
                                <option value="Out for Delivery">Out for Delivery</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VIEW: Restaurants Manager */}
            {activeTab === 'restaurants' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Form to Add Restaurant */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-gray-100 dark:border-slate-800/50 shadow-sm space-y-4">
                  <h3 className="font-bold text-base flex items-center gap-1.5"><Store size={18} className="text-brand" /> Add Kitchen Profile</h3>
                  
                  {formMsg && <p className="text-xs font-medium text-brand">{formMsg}</p>}

                  <form onSubmit={handleCreateRestaurant} className="space-y-3">
                    <input
                      type="text"
                      required
                      placeholder="Restaurant Name (e.g. Taco Villa)"
                      value={restName}
                      onChange={(e) => setRestName(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                    />
                    <textarea
                      required
                      placeholder="Kitchen description & speciality..."
                      value={restDesc}
                      onChange={(e) => setRestDesc(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Cuisine list (comma separated: Pizza,Italian)"
                      value={restCuisines}
                      onChange={(e) => setRestCuisines(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                    />
                    
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Street"
                        value={restStreet}
                        onChange={(e) => setRestStreet(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={restCity}
                        onChange={(e) => setRestCity(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Zip"
                        value={restZip}
                        onChange={(e) => setRestZip(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Min Order ($)"
                        value={restMinOrder}
                        onChange={(e) => setRestMinOrder(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Delivery Time (mins)"
                        value={restDeliveryTime}
                        onChange={(e) => setRestDeliveryTime(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="Image URL (Optional)"
                      value={restImage}
                      onChange={(e) => setRestImage(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                    />

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-brand hover:bg-brand-dark text-white rounded-xl text-xs font-bold transition-all shadow-md mt-2"
                    >
                      Save Restaurant
                    </button>
                  </form>
                </div>

                {/* Restaurants Grid List */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="font-bold text-base">Active Kitchen Profiles ({restaurants.length})</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {restaurants.map((rest) => (
                      <div key={rest._id} className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-gray-100 dark:border-slate-800/50 shadow-sm flex gap-3">
                        <img
                          src={rest.image}
                          alt={rest.name}
                          className="w-16 h-16 rounded-2xl object-cover bg-gray-50"
                        />
                        <div className="flex-1 min-w-0 py-0.5">
                          <div className="flex justify-between items-start gap-1">
                            <h4 className="font-bold text-sm truncate">{rest.name}</h4>
                            <button
                              onClick={() => handleDeleteRestaurant(rest._id)}
                              className="text-gray-400 hover:text-red-500 transition-colors p-1"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <p className="text-[10px] text-gray-400 truncate">{rest.cuisine.join(', ')}</p>
                          <p className="text-[10px] text-gray-500 mt-2 font-light line-clamp-1">{rest.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* VIEW: Menu Items Manager */}
            {activeTab === 'menu' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Form to Add Menu Item */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-gray-100 dark:border-slate-800/50 shadow-sm space-y-4">
                  <h3 className="font-bold text-base flex items-center gap-1.5"><Plus size={18} className="text-brand" /> Add Menu Dish</h3>
                  
                  {formMsg && <p className="text-xs font-medium text-brand">{formMsg}</p>}

                  <form onSubmit={handleCreateMenuItem} className="space-y-3">
                    
                    <div className="space-y-1">
                      <label className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider block">Assign Restaurant</label>
                      <select
                        value={menuRestId}
                        onChange={(e) => setMenuRestId(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      >
                        {restaurants.map((r) => (
                          <option key={r._id} value={r._id}>{r.name}</option>
                        ))}
                      </select>
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Dish Name (e.g. Cheese Nachos)"
                      value={menuName}
                      onChange={(e) => setMenuName(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                    />

                    <textarea
                      required
                      placeholder="Dish description & ingredients..."
                      value={menuDesc}
                      onChange={(e) => setMenuDesc(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="Price ($)"
                        value={menuPrice}
                        onChange={(e) => setMenuPrice(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      />
                      
                      <select
                        value={menuCat}
                        onChange={(e) => setMenuCat(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      >
                        {categories.map((c) => (
                          <option key={c._id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <input
                      type="text"
                      placeholder="Image URL (Optional)"
                      value={menuImg}
                      onChange={(e) => setMenuImg(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                    />

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-brand hover:bg-brand-dark text-white rounded-xl text-xs font-bold transition-all shadow-md mt-2"
                    >
                      Save Menu Item
                    </button>
                  </form>
                </div>

                {/* Menu Items List */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="font-bold text-base">Menu Items Directory ({menuItems.length})</h3>
                  <div className="max-h-[500px] overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                    {menuItems.map((item) => (
                      <div key={item._id} className="bg-white dark:bg-slate-800 p-3 rounded-2xl border border-gray-100 dark:border-slate-800/50 shadow-sm flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 rounded-xl object-cover bg-gray-50"
                          />
                          <div>
                            <h4 className="font-bold text-gray-800 dark:text-gray-200">{item.name}</h4>
                            <p className="text-[10px] text-gray-400">Category: {item.category} | Price: <span className="font-bold text-brand">${item.price.toFixed(2)}</span></p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteMenuItem(item._id)}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1.5"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </>
        )}

      </div>
    </div>
  );
}
