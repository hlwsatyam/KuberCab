
const mongoose = require('mongoose');
 


const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  price: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  vehicle: {
    type: String,
    required: true
  },
  carModels: {
    type: String,
    required: true
  },
  features: [{
    type: String
  }],
  popular: {
    type: Boolean,
    default: false
  },
  color: {
    type: String,
    default: '#007AFF'
  },
  gradient: {
    type: String,
    default: 'linear-gradient(135deg, #007AFF, #0056CC)'
  },
  icon: {
    type: String,
    default: '🚗'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Package = mongoose.model('Package', packageSchema);
 






module.exports=Package