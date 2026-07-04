const socketio = require('socket.io');

let io;

const init = (server) => {
  io = socketio(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // User joins a room specific to their order
    socket.on('joinOrder', (orderId) => {
      socket.join(orderId);
      console.log(`Socket ${socket.id} joined room: ${orderId}`);
    });

    // Join admin updates channel
    socket.on('joinAdmins', () => {
      socket.join('admins');
      console.log(`Socket ${socket.id} joined admin notifications channel`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

// Send order status updates in real-time
const sendOrderStatusUpdate = (order) => {
  if (io) {
    io.to(order._id.toString()).emit('orderStatusUpdate', {
      orderId: order._id,
      status: order.status,
      paymentStatus: order.paymentStatus,
    });
    console.log(`Socket broadcast: Order ${order._id} updated to ${order.status}`);
  }
};

module.exports = {
  init,
  getIO,
  sendOrderStatusUpdate,
};
