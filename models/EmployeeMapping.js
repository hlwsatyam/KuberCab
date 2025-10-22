// models/EmployeeMapping.js
const mongoose = require("mongoose");

const EmployeeMappingSchema = new mongoose.Schema({
  oldEmployeeId: {
    type: String,
 
    
    trim: true,
    set: (v) => v.toUpperCase(),
  },
  oldUserId: {
    type: String,
  
   
    trim: true,
     
  },
  newEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // user schema ka ref
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

EmployeeMappingSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

const EmployeeMapping = mongoose.model("EmployeeMapping", EmployeeMappingSchema);
module.exports = EmployeeMapping;
