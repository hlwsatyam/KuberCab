const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    
   date: {
  type: Date,
  required: true,
  index: true,
 
},
    status: {
      type: String,
      enum: [
        "present",
        "absent",
       
        "pending",
        "approved",
        "rejected",
      ],
      required: true,
    },
    checkInTime: {
      type: Date,
    },
    checkOutTime: {
      type: Date,
    },
    hoursWorked: {
      type: Number,
    },
    location: {
      type: String,
      trim: true,
    },
    checkOutLocation: {
      type: String,
      trim: true,
    },
    checkInLocation: {
      type: String,
      trim: true,
    },
    checkOutStore: {
      type: String,
      trim: true,
    },
    checkInStore: {
      type: String,
      trim: true,
    },
    checkOutImage: {
      type: String,
       
    },
    checkInImage: {
      type: String,
     
    },
    checkOutFD: {
      type: Boolean,
      default:false,
     
    },
    checkInFD: {
    type: Boolean,
      default:false,
     
    },
    leaveType: {
      type: String,
      enum: ["Casual Leave", "Sick Leave", "Personal Leave", "Other"],
      trim: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    checkedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }  
);



attendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ userId: 1, status: 1 });







// tgyyt




// ✅ जब एक user की attendance लानी हो, date range और sorting के साथ
attendanceSchema.index({ userId: 1, date: -1, status: 1 });

// ✅ जब सिर्फ status/date filter करना हो (reports, dashboards)
attendanceSchema.index({ status: 1, date: -1 });

// ✅ अगर सिर्फ date range की search बार-बार करनी है
attendanceSchema.index({ date: -1 });

// ✅ अगर किसी particular user की सारी attendance fast चाहिए
attendanceSchema.index({ userId: 1, status: 1, date: -1 });





 
  
 

// ghgh



const Attendance = mongoose.model("Attendance", attendanceSchema);

module.exports = Attendance;
