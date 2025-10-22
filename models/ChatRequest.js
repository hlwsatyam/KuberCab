// server/models/ChatRequest.js
const mongoose = require('mongoose');

const chatRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false 
  },
  guestId: {
    type: String,
    required: false
  },
  socketId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open'
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  },
  unreadCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});
const chatRequest = mongoose.model('ChatRequest', chatRequestSchema);
module.exports=chatRequest