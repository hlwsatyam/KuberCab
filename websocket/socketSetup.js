// server/websocket/socketSetup.js
const socketIO = require('socket.io');

const initializeWebSockett = (server) => {
  console.log('🔧 Initializing WebSocket server...');
  
  const io = socketIO(server, {
    cors: {
      origin: ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
      methods: ["GET", "POST"],
      credentials: true
    },
    transports: ['websocket', 'polling']
  });

  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);
    
    const userInfo = socket.handshake.query;
    console.log('User details:', userInfo);

    // Store user
    connectedUsers.set(socket.id, {
      socketId: socket.id,
      ...userInfo,
      connectedAt: new Date()
    });

    // Send welcome message
    const welcomeMessage = userInfo.userType === 'authenticated' 
      ? `Welcome back ${userInfo.userName}! 🤖 How can I help you today?`
      : 'Hello! 👋 Welcome to support chat. How can I assist you today?';

    socket.emit('bot_response', {
      message: welcomeMessage,
      options: [
        'Track order status',
        'Get product information',
        'Technical support',
        'Account assistance'
      ]
    });

    // Handle messages
    socket.on('user_message', async (data) => {
      console.log('📨 Message received:', data.message);
      
      // Show typing
      socket.emit('typing_start');
      
      // Simulate processing
      setTimeout(() => {
        const response = generateBotResponse(data.message, data.userInfo);
        socket.emit('bot_response', response);
      }, 1500);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('❌ Client disconnected:', socket.id);
      connectedUsers.delete(socket.id);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  // Handle connection errors
  io.engine.on("connection_error", (err) => {
    console.log('🔴 WebSocket connection error:', err);
  });

  console.log('🚀 WebSocket server initialized successfully');
  return io;
};

function generateBotResponse(userMessage, userInfo) {
  const message = userMessage.toLowerCase();
  const userName = userInfo?.name || 'there';

  if (message.includes('order') || message.includes('track')) {
    return {
      message: `Hi ${userName}! I can help you track your order. Please provide your order ID.`,
      quickReplies: ['Check order status', 'Cancel order']
    };
  } else if (message.includes('product')) {
    return {
      message: `I can provide product information, ${userName}. Which product are you interested in?`,
      quickReplies: ['Product specs', 'Pricing', 'Availability']
    };
  } else if (message.includes('support')) {
    return {
      message: `For technical support, ${userName}, please describe your issue.`,
      quickReplies: ['Common issues', 'Contact support']
    };
  } else {
    return {
      message: `I understand you're asking about "${userMessage}", ${userName}. How can I assist you further?`,
      options: ['Get help', 'Contact support', 'Browse products']
    };
  }
}

module.exports = { initializeWebSockett };