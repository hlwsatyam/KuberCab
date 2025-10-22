const mongoose = require("mongoose");

const compOffSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },

    month: {
      type: Number,  
      required: true,
    },

    totalLeaves: {
      type: Number,  
      default: 5,    
    },

       totalLeavesExplain: [
      {
        date: { type: Date, required: true },
        type: { type: String, required: true, trim: true }, // e.g. "Sunday", "Holiday", "Medical Leave"
        description: { type: String, trim: true }, // optional note
      },
    ],

    usedLeaves: [
      {
        date: { type: Date, required: true },  
      },
    ],

    status: {
      type: String,
      enum: ["active", "expired"],
      default: "active",
    },

    expiryDate: {
      type: Date, // 60 days after month ends
      required: true,
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

compOffSchema.index({ userId: 1, year: 1, month: 1 }, { unique: true });
compOffSchema.index({ expiryDate: 1, status: 1 });

const CompOff = mongoose.model("CompOff", compOffSchema);

module.exports = CompOff;
