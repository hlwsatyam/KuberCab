const mongoose = require('mongoose');


const messageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  priority: {
    type: String,
   
    default: 'medium'
  }
}, {
  timestamps: true
});

const Message = mongoose.model('ScrollMessage', messageSchema);
module.exports=Message