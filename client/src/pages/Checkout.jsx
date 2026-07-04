import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, MapPin, CreditCard, ChevronRight, Plus, Trash2, ArrowLeft, ShieldAlert } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

export default function Checkout() {
  const { cartItems, subtotal, deliveryCharge, grandTotal, clearCart, restaurantId } = useContext(CartContext);
  const { user, addAddress, removeAddress } = useContext(AuthContext);
  
  const navigate = useNavigate();

  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Stripe');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // New Address Form fields
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [saveToProfile, setSaveToProfile] = useState(true);

  // Stripe Mock Card Details
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCVC, setCardCVC] = useState('***');

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/');
    }
  }, [cartItems, navigate]);

  const handleAddNewAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !zip) {
      setErrorMsg('Please fill in street, city, and zip code.');
      return;
    }

    const newAddr = { street, city, state, zip, isDefault: user?.addresses?.length === 0 };

    if (saveToProfile) {
      const res = await addAddress(newAddr);
      if (res.success) {
        // Clear inputs & toggle
        setStreet('');
        setCity('');
        setState('');
        setZip('');
        setShowNewAddressForm(false);
        // Select the newly added address
        setSelectedAddressIndex(user.addresses.length);
      } else {
        setErrorMsg(res.message);
      }
    } else {
      // Temporarily use without saving
      // Create local state fallback if needed, but saving to profile is preferred
      user.addresses.push(newAddr);
      setSelectedAddressIndex(user.addresses.length - 1);
      setShowNewAddressForm(false);
    }
  };

  const handlePlaceOrder = async () => {
    setErrorMsg('');
    
    // Validate address
    const activeAddress = user?.addresses?.[selectedAddressIndex];
    if (!activeAddress) {
      setErrorMsg('Please select or add a delivery address.');
      return;
    }

    setIsPlacingOrder(true);
    try {
      const orderPayload = {
        restaurantId,
        items: cartItems.map(item => ({
          menuItem: item.menuItem._id,
          name: item.menuItem.name,
          price: item.menuItem.price,
          quantity: item.quantity,
        })),
        deliveryAddress: {
          street: activeAddress.street,
          city: activeAddress.city,
          state: activeAddress.state || '',
          zip: activeAddress.zip,
        },
        paymentMethod,
      };

      const res = await api.post('/orders', orderPayload);
      if (res.data.success) {
        const orderId = res.data.data._id;
        // Clean cart in state & localStorage
        await clearCart();
        // Redirect to live order tracking page
        navigate(`/orders/${orderId}`, { state: { justPlaced: true } });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to place order. Try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors duration-200 font-sans">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Header link */}
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-brand transition-colors">
            <ArrowLeft size={16} /> Back to menu
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Checkout Details</h1>
        </div>

        {errorMsg && (
          <div className="mb-6 flex items-center gap-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-sm font-medium rounded-2xl border border-red-100 dark:border-red-950/30">
            <ShieldAlert size={18} className="flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Checkout Steps (Left Column) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Address Manager */}
            <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800/50 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <MapPin size={22} className="text-brand" />
                  <h2 className="text-lg font-bold">Delivery Address</h2>
                </div>
                {!showNewAddressForm && (
                  <button
                    onClick={() => setShowNewAddressForm(true)}
                    className="text-xs font-semibold text-brand hover:underline flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Address
                  </button>
                )}
              </div>

              {/* Saved Addresses list */}
              {!showNewAddressForm && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {user?.addresses?.length === 0 ? (
                    <div className="sm:col-span-2 text-center py-6 text-sm text-gray-500 dark:text-gray-400">
                      No saved addresses. Please click "Add Address" to set a delivery point.
                    </div>
                  ) : (
                    user?.addresses?.map((addr, idx) => {
                      const active = selectedAddressIndex === idx;
                      return (
                        <div
                          key={addr._id || idx}
                          onClick={() => setSelectedAddressIndex(idx)}
                          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                            active
                              ? 'border-brand bg-brand/5 dark:bg-brand/10 shadow-sm'
                              : 'border-gray-200 dark:border-slate-700 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-1">
                            <span className="text-xs font-bold text-gray-400 uppercase">Address #{idx + 1}</span>
                            {addr.isDefault && (
                              <span className="text-[9px] bg-brand text-white px-2 py-0.5 rounded-full font-bold">Default</span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-gray-800 dark:text-gray-200 mt-2">{addr.street}</p>
                          <p className="text-xs text-gray-500 mt-1">{addr.city}, {addr.state} {addr.zip}</p>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeAddress(addr._id);
                              setSelectedAddressIndex(0);
                            }}
                            className="text-[10px] text-gray-400 hover:text-red-500 font-semibold mt-3 block"
                          >
                            Remove Address
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* New Address Form */}
              {showNewAddressForm && (
                <form onSubmit={handleAddNewAddress} className="border-t border-gray-150 dark:border-slate-700 pt-4 space-y-4">
                  <h3 className="font-bold text-sm">Add New Delivery Location</h3>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Street Address</label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="123 Main St, Apt 4B"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-brand"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">City</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Los Angeles"
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-brand"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">State</label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="CA"
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-brand"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Zip Code</label>
                      <input
                        type="text"
                        required
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        placeholder="90001"
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-brand"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="save-profile-check"
                      checked={saveToProfile}
                      onChange={(e) => setSaveToProfile(e.target.checked)}
                      className="accent-brand cursor-pointer"
                    />
                    <label htmlFor="save-profile-check" className="text-xs text-gray-500 cursor-pointer">
                      Save this address to my profile
                    </label>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(false)}
                      className="px-4 py-2 border border-gray-200 dark:border-slate-700 rounded-xl text-xs font-semibold hover:bg-gray-50 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-brand text-white rounded-xl text-xs font-semibold hover:bg-brand-dark"
                    >
                      Save & Select
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Step 2: Payment Selector */}
            <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800/50 space-y-4">
              <div className="flex items-center gap-2">
                <CreditCard size={22} className="text-brand" />
                <h2 className="text-lg font-bold">Select Payment Method</h2>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {['Stripe', 'Razorpay', 'COD'].map((method) => {
                  const active = paymentMethod === method;
                  return (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`p-3 rounded-2xl border text-xs font-bold transition-all ${
                        active
                          ? 'border-brand bg-brand/5 dark:bg-brand/10 text-brand shadow-sm'
                          : 'border-gray-200 dark:border-slate-700 text-gray-500 bg-transparent hover:bg-gray-50'
                      }`}
                    >
                      {method === 'Stripe' ? 'Stripe Checkout' : method === 'Razorpay' ? 'Razorpay API' : 'Cash on Delivery'}
                    </button>
                  );
                })}
              </div>

              {/* Payment Details Container */}
              {paymentMethod === 'Stripe' && (
                <div className="bg-gray-50 dark:bg-slate-900 p-5 rounded-2xl border border-gray-100 dark:border-slate-800/50 mt-4 space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-200 dark:border-slate-700 pb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase">Demo Stripe Checkout</span>
                    <span className="text-[10px] bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full font-bold">Sandbox Mode</span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider block">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider block">Expiry</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider block">CVC</label>
                        <input
                          type="password"
                          value={cardCVC}
                          onChange={(e) => setCardCVC(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'Razorpay' && (
                <div className="p-4 bg-blue-50 dark:bg-slate-700/50 text-blue-700 dark:text-gray-300 rounded-2xl text-xs leading-relaxed border border-blue-150 dark:border-slate-700">
                  Razorpay payment window will be simulated upon order placement. Total charges: <span className="font-bold text-gray-900 dark:text-white">${grandTotal.toFixed(2)}</span>
                </div>
              )}

              {paymentMethod === 'COD' && (
                <div className="p-4 bg-amber-50 dark:bg-slate-700/50 text-amber-700 dark:text-gray-300 rounded-2xl text-xs leading-relaxed border border-amber-150 dark:border-slate-700">
                  Please keep exact change of <span className="font-bold text-gray-900 dark:text-white">${grandTotal.toFixed(2)}</span> ready to pay our delivery executive.
                </div>
              )}
            </div>

          </div>

          {/* Pricing & Checkout Summary Card (Right Column) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800/50 sticky top-24 space-y-5">
              <div className="flex items-center gap-2 border-b border-gray-100 dark:border-slate-700 pb-3">
                <ShoppingBag size={20} className="text-brand" />
                <h2 className="text-base font-bold">Order Summary</h2>
              </div>

              {/* Items List */}
              <div className="max-h-56 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                {cartItems.map((item) => (
                  <div key={item.menuItem._id} className="flex justify-between items-center text-xs gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 dark:text-gray-200 truncate">{item.menuItem.name}</p>
                      <p className="text-[10px] text-gray-400 font-medium">Qty: {item.quantity} × ${item.menuItem.price.toFixed(2)}</p>
                    </div>
                    <span className="font-bold text-gray-700 dark:text-gray-300">${(item.menuItem.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Pricing Breakdown */}
              <div className="border-t border-gray-100 dark:border-slate-700 pt-4 space-y-2 text-xs md:text-sm font-medium text-gray-500">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-gray-800 dark:text-gray-200">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge</span>
                  <span className="text-gray-800 dark:text-gray-200">
                    {deliveryCharge === 0 ? 'FREE' : `$${deliveryCharge.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-gray-150 dark:border-slate-700 pt-3 text-sm md:text-base font-extrabold text-gray-900 dark:text-white">
                  <span>Total Amount</span>
                  <span className="text-brand">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Order Placement button */}
              <button
                id="place-order-submit-button"
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder}
                className="w-full py-3.5 bg-brand hover:bg-brand-dark text-white rounded-2xl font-semibold text-sm transition-all focus:outline-none focus:ring-4 focus:ring-brand/20 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand/10"
              >
                {isPlacingOrder ? 'Processing Payment...' : 'Pay & Place Order'}
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
