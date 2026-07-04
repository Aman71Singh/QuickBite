import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, MapPin, CheckCircle, Package, Truck, Compass, Phone, Calendar, ArrowLeft } from 'lucide-react';
import api from '../utils/api';
import { SocketContext } from '../context/SocketContext';

export default function OrderTracking() {
  const { id } = useParams();
  const { socket } = useContext(SocketContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch initial details
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        if (res.data.success) {
          setOrder(res.data.data);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load order tracking details.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  // Handle live WebSocket listener for updates
  useEffect(() => {
    if (socket && order) {
      // Join order room
      socket.emit('joinOrder', id);

      // Listen for status changes
      socket.on('orderStatusUpdate', (data) => {
        if (data.orderId === id) {
          setOrder((prev) => prev ? { ...prev, status: data.status, paymentStatus: data.paymentStatus || prev.paymentStatus } : null);
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('orderStatusUpdate');
      }
    };
  }, [socket, order, id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand border-r-2 mx-auto"></div>
          <p className="text-sm font-medium text-gray-500">Connecting to tracking server...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 text-center py-20 px-4">
        <ShieldAlert size={64} className="text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold">Order Tracking Offline</h2>
        <p className="text-gray-500 mt-2">{error || 'Order details not found.'}</p>
        <Link to="/" className="mt-6 px-6 py-2.5 bg-brand text-white rounded-2xl font-semibold text-sm">
          Return Home
        </Link>
      </div>
    );
  }

  // Map status indexes
  const statusSteps = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];
  const activeIndex = statusSteps.indexOf(order.status);

  const getStepIcon = (stepName) => {
    switch (stepName) {
      case 'Pending': return <ShoppingBag size={20} />;
      case 'Preparing': return <Package size={20} />;
      case 'Out for Delivery': return <Truck size={20} />;
      case 'Delivered': return <CheckCircle size={20} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors duration-200 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <Link to="/profile" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-brand transition-colors">
              <ArrowLeft size={16} /> Order history
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight mt-2 leading-none">
              Track Order <span className="text-brand font-mono">#{order._id.substring(order._id.length - 6)}</span>
            </h1>
          </div>
          <span className="px-4 py-1.5 bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-bold rounded-full text-xs shadow-sm capitalize tracking-wider animate-pulse">
            {order.status}
          </span>
        </div>

        {/* Live Delivery Status Progress Bar */}
        <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800/50 mb-8 space-y-6">
          <h2 className="text-lg font-bold">Delivery Status</h2>

          {/* Visual progress bar */}
          <div className="relative">
            {/* Background progress track line */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 dark:bg-slate-700 -translate-y-1/2 z-0"></div>
            
            {/* Active progress track line */}
            <div
              className="absolute top-1/2 left-0 h-1 bg-brand -translate-y-1/2 z-0 transition-all duration-700 ease-out"
              style={{ width: `${(activeIndex / (statusSteps.length - 1)) * 100}%` }}
            ></div>

            {/* Steppers */}
            <div className="relative flex justify-between z-10">
              {statusSteps.map((step, idx) => {
                const done = idx <= activeIndex;
                const active = idx === activeIndex;
                return (
                  <div key={step} className="flex flex-col items-center gap-2 select-none">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                        active
                          ? 'bg-brand border-brand text-white shadow-lg shadow-brand/20 scale-110'
                          : done
                          ? 'bg-brand border-brand text-white'
                          : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-400'
                      }`}
                    >
                      {getStepIcon(step)}
                    </div>
                    <span
                      className={`text-[10px] md:text-xs font-bold ${
                        active ? 'text-brand' : done ? 'text-gray-800 dark:text-gray-200' : 'text-gray-400'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery estimate note */}
          <div className="pt-4 border-t border-gray-100 dark:border-slate-700/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs font-medium text-gray-500">
            <div className="flex items-center gap-1.5">
              <Compass size={16} className="text-brand animate-spin" />
              <span>
                {activeIndex === 3
                  ? 'Your food has been delivered successfully. Enjoy!'
                  : `Estimated delivery time remaining: ~${order.restaurant.deliveryTime} minutes.`}
              </span>
            </div>
            <span>Payment Status: <span className={`font-bold uppercase ${order.paymentStatus === 'Paid' ? 'text-green-500' : 'text-amber-500'}`}>{order.paymentStatus}</span></span>
          </div>
        </div>

        {/* Detailed Order Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Order Details list */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800/50 space-y-4">
              <h2 className="text-lg font-bold border-b border-gray-100 dark:border-slate-700/50 pb-3 flex items-center gap-2">
                <ShoppingBag size={20} className="text-brand" />
                Items Ordered
              </h2>
              <div className="divide-y divide-gray-100 dark:divide-slate-700 space-y-3">
                {order.items.map((item) => (
                  <div key={item.menuItem} className="pt-3 first:pt-0 flex justify-between items-center text-xs sm:text-sm font-medium">
                    <div>
                      <p className="font-bold text-gray-800 dark:text-gray-200">{item.name}</p>
                      <p className="text-[10px] text-gray-400">Quantity: {item.quantity} × ${item.price.toFixed(2)}</p>
                    </div>
                    <span className="font-bold text-gray-700 dark:text-gray-300">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 dark:border-slate-700 pt-4 flex justify-between items-center font-bold text-sm md:text-base">
                <span>Total Amount paid</span>
                <span className="text-brand text-lg">${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Delivery and Kitchen contacts */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800/50 space-y-4">
              <h2 className="text-lg font-bold border-b border-gray-100 dark:border-slate-700/50 pb-3 flex items-center gap-2">
                <MapPin size={20} className="text-brand" />
                Delivery Details
              </h2>
              
              <div className="space-y-3 text-xs md:text-sm">
                <div>
                  <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">Kitchen Origin</h4>
                  <p className="font-bold text-gray-800 dark:text-gray-200">{order.restaurant.name}</p>
                  <p className="text-gray-500 leading-tight mt-0.5">{order.restaurant.address.street}, {order.restaurant.address.city}</p>
                </div>

                <div className="pt-2">
                  <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">Shipping Address</h4>
                  <p className="font-bold text-gray-800 dark:text-gray-200">{order.deliveryAddress.street}</p>
                  <p className="text-gray-500 leading-tight mt-0.5">{order.deliveryAddress.city}, {order.deliveryAddress.zip}</p>
                </div>

                <div className="pt-3 border-t border-gray-100 dark:border-slate-700/50 flex flex-col gap-2">
                  <a
                    href={`tel:${order.restaurant.phone || '5550192834'}`}
                    className="flex items-center justify-center gap-2 py-2 border border-gray-200 dark:border-slate-700 hover:border-brand rounded-xl font-semibold text-xs transition-colors"
                  >
                    <Phone size={12} /> Contact Kitchen
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
