 const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  storeFetchAPI: String,
 
 
}, { timestamps: true });
const Externalvariable= mongoose.model('externalvariable', settingsSchema);
module.exports =Externalvariable