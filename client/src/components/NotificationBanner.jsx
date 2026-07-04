import React, { useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import { X, Bell, PackageOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotificationBanner() {
  const { notifications, removeNotification } = useContext(SocketContext);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full p-2">
      {notifications.map((n) => (
        <div
          key={n.id}
          className="glass-panel p-4 rounded-2xl shadow-2xl border border-brand/20 bg-white/95 dark:bg-slate-900/95 flex items-start gap-3 transform transition-all duration-300 animate-pulse-once"
          style={{
            animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          <style>{`
            @keyframes slideIn {
              from { transform: translateX(100%); opacity: 0; }
              to { transform: translateX(0); opacity: 1; }
            }
          `}</style>
          <div className="p-2 bg-brand/10 text-brand rounded-xl">
            <Bell size={18} className="text-brand" />
          </div>
          <div className="flex-1">
            <span className="text-xs text-gray-400 block">Order Alert</span>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mt-0.5">{n.text}</p>
            <Link
              to={`/orders/${n.orderId}`}
              className="text-xs font-semibold text-brand hover:underline mt-1.5 inline-flex items-center gap-1"
              onClick={() => removeNotification(n.id)}
            >
              <PackageOpen size={12} />
              Track Order Live
            </Link>
          </div>
          <button
            onClick={() => removeNotification(n.id)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
