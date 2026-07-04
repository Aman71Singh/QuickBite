import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

export default function CartDrawer({ isOpen, onClose }) {
  const {
    cartItems,
    subtotal,
    deliveryCharge,
    grandTotal,
    updateQuantity,
    removeFromCart,
    restaurantName,
  } = useContext(CartContext);
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleCheckout = () => {
    onClose();
    if (isAuthenticated) {
      navigate('/checkout');
    } else {
      navigate('/login', { state: { from: '/checkout' } });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl flex flex-col h-full border-l border-gray-100 dark:border-slate-800 transition-colors duration-200">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-900/50">
            <div className="flex items-center gap-2">
              <ShoppingBag size={20} className="text-brand" />
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Shopping Cart</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Cart Contents */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-20 space-y-4">
                <div className="mx-auto h-20 w-20 bg-gray-50 dark:bg-slate-850 rounded-full flex items-center justify-center text-gray-400">
                  <ShoppingBag size={36} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">Your cart is empty</h3>
                  <p className="text-xs text-gray-400 mt-1 max-w-[200px] mx-auto">Add items from your favorite restaurant to start an order.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="p-3 bg-brand/5 border border-brand/10 rounded-2xl text-xs text-brand font-medium">
                  Ordering from: <span className="font-bold">{restaurantName}</span>
                </div>

                <div className="space-y-4 divide-y divide-gray-100 dark:divide-slate-800">
                  {cartItems.map((item) => (
                    <div key={item.menuItem._id} className="pt-4 first:pt-0 flex gap-4">
                      <img
                        src={item.menuItem.image}
                        alt={item.menuItem.name}
                        className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-gray-50 dark:bg-slate-800"
                      />
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-start gap-1">
                          <h4 className="text-xs md:text-sm font-bold text-gray-800 dark:text-gray-200 leading-tight">
                            {item.menuItem.name}
                          </h4>
                          <span className="text-xs md:text-sm font-extrabold text-brand">
                            ${(item.menuItem.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400">${item.menuItem.price.toFixed(2)} each</p>

                        <div className="flex justify-between items-center pt-2">
                          {/* Quantity selectors */}
                          <div className="flex items-center border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden scale-90 origin-left">
                            <button
                              onClick={() => updateQuantity(item.menuItem._id, item.quantity - 1)}
                              className="px-2 py-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="px-2 text-xs font-bold font-sans">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.menuItem._id, item.quantity + 1)}
                              className="px-2 py-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          {/* Trash button */}
                          <button
                            onClick={() => removeFromCart(item.menuItem._id)}
                            className="text-gray-400 hover:text-red-500 transition-colors p-1"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Pricing & Checkout Summary */}
          {cartItems.length > 0 && (
            <div className="px-6 py-6 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/50 space-y-4">
              <div className="space-y-2 text-xs md:text-sm font-medium text-gray-500 dark:text-gray-400">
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
                {deliveryCharge > 0 && (
                  <p className="text-[10px] text-green-500 text-right">Add ${(30 - subtotal).toFixed(2)} more for free delivery</p>
                )}
                <div className="flex justify-between border-t border-gray-200 dark:border-slate-700 pt-3 text-sm md:text-base font-extrabold text-gray-900 dark:text-white">
                  <span>Total Amount</span>
                  <span className="text-brand">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                id="cart-drawer-checkout-button"
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-2 py-3 bg-brand hover:bg-brand-dark text-white rounded-2xl font-semibold text-sm transition-all shadow-lg shadow-brand/10 mt-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
