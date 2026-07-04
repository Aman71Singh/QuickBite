import React, { createContext, useEffect, useState, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Connect to Socket.io backend server
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    console.log('Socket.io client connected to backend');

    return () => {
      newSocket.disconnect();
      console.log('Socket.io client disconnected');
    };
  }, []);

  useEffect(() => {
    if (socket && user) {
      // Connect to relevant sockets
      if (user.role === 'admin') {
        socket.emit('joinAdmins');
      }

      // Listener for order status updates
      socket.on('orderStatusUpdate', (data) => {
        const orderShortId = data.orderId.substring(data.orderId.length - 6);
        const textMessage = `Order #${orderShortId} has been updated to "${data.status}".`;
        
        // Add to active notifications banner/drawer
        setNotifications((prev) => [
          {
            id: Math.random().toString(36).substr(2, 9),
            text: textMessage,
            status: data.status,
            orderId: data.orderId,
            timestamp: new Date()
          },
          ...prev
        ]);
      });
    }

    return () => {
      if (socket) {
        socket.off('orderStatusUpdate');
      }
    };
  }, [socket, user]);

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <SocketContext.Provider value={{ socket, notifications, removeNotification }}>
      {children}
    </SocketContext.Provider>
  );
};
