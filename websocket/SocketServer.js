// server/websocket/SocketServer.js
const socketIO = require('socket.io');

class SocketServer {
  constructor(server) {
    console.log('🔄 Creating SocketServer instance...');

    this.io = socketIO(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.connectedClients = new Map();
    this.setupSocketEvents();
  }

  setupSocketEvents() {
    this.io.on('connection', (socket) => {
      console.log('🎉 New client connected:', socket.id);

      const query = socket.handshake.query;
      console.log('📋 Connection query:', query);

      // Store client
      this.connectedClients.set(socket.id, {
        id: socket.id,
        userId: query.userId,
        userName: query.userName,
        userType: query.userType,
        connectedAt: new Date(),
      });

      // Send immediate welcome message
      socket.emit('connected', {
        message: 'Connected to chat server successfully!',
        socketId: socket.id,
      });

      // Welcome message after short delay
      setTimeout(() => {
        const welcomeMsg =
          query.userType === 'authenticated'
            ? `Welcome back ${query.userName}! 🤖 How can I help you today?`
            : 'Hello! 👋 Welcome to our support chat. How can I assist you?';

        socket.emit('bot_response', {
          message: welcomeMsg,
          options: [
            'Track order status',
            'Product information',
            'Technical support',
            'Account help',
          ],
        });
      }, 500);

      // Handle user messages
      socket.on('user_message', (data) => {
        console.log('💬 Message received:', data);

        // Show typing indicator
        socket.emit('typing_start');

        // Simulate bot thinking
        setTimeout(() => {
          const response = this.generateBotResponse(data.message, data.userInfo);
          socket.emit('bot_response', response);
        }, 1000 + Math.random() * 1000);
      });

      // Handle disconnection
      socket.on('disconnect', (reason) => {
        console.log('🔌 Client disconnected:', socket.id, 'Reason:', reason);
        this.connectedClients.delete(socket.id);
        console.log(`📊 Remaining connections: ${this.connectedClients.size}`);
      });
    });

    // Handle connection errors
    this.io.engine.on('connection_error', (err) => {
      console.log('🔴 WebSocket connection error:', err);
    });

    console.log('✅ SocketServer setup completed');
  }

  generateBotResponse(userMessage, userInfo) {
    const message = userMessage.toLowerCase();
    const userName = userInfo?.name || 'Guest';

    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return {
        message: `Hello ${userName}! 👋 How can I assist you today?`,
        options: ['Product help', 'Technical support', 'Order status'],
      };
    } else if (message.includes('order') || message.includes('track')) {
      return {
        message: `I can help you with order tracking ${userName}! Please provide your order ID.`,
        quickReplies: ['Where is my order?', 'Cancel order', 'Return item'],
      };
    } else if (message.includes('product')) {
      return {
        message: `I can provide product information ${userName}. What product are you looking for?`,
        quickReplies: ['Product details', 'Pricing', 'Availability'],
      };
    } else if (message.includes('support') || message.includes('help')) {
      return {
        message: `I'm here to help ${userName}! Please describe your issue.`,
        quickReplies: ['Technical issue', 'Account problem', 'Billing question'],
      };
    } else {
      return {
        message: `I understand you're asking about "${userMessage}". Could you provide more details ${userName}?`,
        options: ['Get specific help', 'Contact support', 'Browse products'],
      };
    }
  }

  getIO() {
    return this.io;
  }

  getConnectedUsers() {
    return Array.from(this.connectedClients.values());
  }
}

module.exports = SocketServer;