// server/websocket/index.js
const SocketServer = require('./SocketServer');

let socketServer;

const initializeWebSocket = (httpServer) => {
  socketServer = new SocketServer(httpServer);
  console.log('🚀 WebSocket server initialized');
  return socketServer;
};
 
const getSocketServer = () => {
  if (!socketServer) {
    throw new Error('WebSocket server not initialized');
  }
  return socketServer;
};

module.exports = {
  initializeWebSocket,
  getSocketServer,
};