const mongoose = require("mongoose");

const HolidaySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    required: true
  },
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['national', 'regional', 'optional'],
    default: 'national'
  },

  // Multiple scope configuration
  scope: {
    type: {
      type: String,
      enum: ['branch', 'department', 'role'],
      required: true
    },
    branches: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CompanyBranch"
      }
    ],
    departments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department"
      }
    ],
    roles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role"
      }
    ]
  },

  isActive: {
    type: Boolean,
    default: true
  },
  isExpired: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: () => new Date()
  },
  updatedAt: {
    type: Date,
    default: () => new Date()
  },
});

// Middleware for save
HolidaySchema.pre("save", function (next) {
  this.updatedAt = new Date();

  // Holiday expiry check (based on Indian timezone)
  const moment = require("moment-timezone");
  const indiaNow = moment().tz("Asia/Kolkata").startOf("day");

  if (moment(this.date).isBefore(indiaNow)) {
    this.isExpired = true;
  }
  
  next();
});

// Middleware for update
HolidaySchema.pre("findOneAndUpdate", function (next) {
  this.set({ updatedAt: new Date() });
  next();
});

const Holiday = mongoose.model("Holiday", HolidaySchema);
module.exports = Holiday;
