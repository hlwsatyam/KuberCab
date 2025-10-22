const { default: mongoose } = require("mongoose");
const Attendance = require("../models/Attendance");
const Organization = require("../models/Organization");
const Regularization = require("../models/Regularization");
const { startOfDay, endOfDay } = require("date-fns");
const moment = require("moment-timezone");
const User = require("../models/User");
 

 const createDynamicModel = require("../models/dynamicModel.js");
const { sendRegulizationNotification } = require("../helper/l1.js");
const Store = createDynamicModel("storelist", {});

exports.createRegularization = async (req, res) => {
  try {
    const { userId, date, checkInTime, checkOutTime, remarks } = req.body;

    // Requested date in IST (start of day)
    const requestedDateIST = moment.tz(date, "Asia/Kolkata").startOf("day");

    // Today's date in IST (start of day)
    const todayIST = moment.tz("Asia/Kolkata").startOf("day");

    // ⛔ Block if requested date is today or future
    if (requestedDateIST.isSameOrAfter(todayIST)) {
      return res.status(400).json({
        success: false,
        message: "Regularization can only be created for past dates",
      });
    }




 

// Last 7 days window (inclusive)
const sevenDaysAgoIST = todayIST.clone().subtract(7, "days");

if (requestedDateIST.isBefore(sevenDaysAgoIST)) {
  return res.status(400).json({
    success: false,
    message: "Date must be within the last 7 days",
  });
}






    // Get month start & end (for 5/month limit)
    const monthStart = requestedDateIST.clone().startOf("month").toDate();
    const monthEnd = requestedDateIST.clone().endOf("month").toDate();

    const monthlyRegularizations = await Regularization.countDocuments({
      userId,
      date: { $gte: monthStart, $lte: monthEnd },
       
     status: { $in: ["pending", "approved", "rejected"] },
    });

    if (monthlyRegularizations >= 5) {
      return res.status(400).json({
        success: false,
        message: "You have reached the maximum limit of 5 regularization requests this month",
      });
    }

    // Check duplicate request
    const existingRequest = await Regularization.findOne({
      userId,
      date: requestedDateIST.toDate(),
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "You already have a regularization request for this date",
      });
    }

 







 // ✅ check user
    const userInfo = await User.findById(userId);
    if (!userInfo) {
      return res.status(400).json({ message: "User not found!" });
    }

    // ✅ find store with either regionalmanager or clustermanager
    const storeDetails = await Store.findOne({
      $or: [{ regionalmanager: userId }, { clustermanager: userId }]
    }).populate([
      {
        path: "regionalmanager",
        populate: {
          path: "Organization",
          populate: {
            path: "department",
            populate: { path: "head" }
          }
        }
      },
      {
        path: "clustermanager",
        populate: {
          path: "Organization",
          populate: {
            path: "department",
            populate: { path: "head" }
          }
        }
      }
    ]);

    let receiver = null;

    if (storeDetails?.regionalmanager?._id?.toString()===userId) {
      // ✅ if regional manager → send to dept head
      receiver = storeDetails.regionalmanager.Organization?.department?.head;
    } else if (storeDetails?.clustermanager?._id?.toString()===userId) {
      // ✅ if cluster manager → send to regional manager if exists else dept head
      const storeWithRegional = await Store.findOne({
        clustermanager: userId,
        regionalmanager: { $exists: true, $ne: null }
      }).populate("regionalmanager");

      receiver =
        storeWithRegional?.regionalmanager ||
        storeDetails.regionalmanager?.Organization?.department?.head;
    } else if (userInfo?.Store) {
      // ✅ employee → send to cluster manager
      receiver = storeDetails?.clustermanager ||storeDetails?.regionalmanager  ;
    }

    if (receiver) {
      await sendRegulizationNotification(userInfo, receiver, req.body);
    }















 

    // Create new request
    const regularization = await Regularization.create({
      userId,
      date: requestedDateIST.toDate(),
      checkInTime,
      checkOutTime,
      remarks,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      data: regularization,
      monthlyCount: monthlyRegularizations + 1,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error creating regularization request",
      error: error.message,
    });
  }
};

 




// Get user's regularization requests
// exports.getUserRegularizations = async (req, res) => {
//   try {
//     const { userId } = req.params;

//     const regularizations = await Regularization.find({ userId })
//       .sort({ date: -1 })
//       .populate("approvedBy", "name");

//     res.json(regularizations);
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Error fetching regularization requests",
//       error: error.message,
//     });
//   }
// };






exports.getUserRegularizations = async (req, res) => {
  try {
    const { userId } = req.params;
    const { 
      page = 1, 
      limit = 10, 
      status, 
      startDate, 
      endDate,
      sortField = "date",
      sortOrder = "desc" 
    } = req.query;
    
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    
    // Build filter object
    const filter = { userId };
    if (status) filter.status = status;
    if (startDate && endDate) {
      filter.date = {
        $gte: startOfDay(new Date(startDate)),
        $lte: endOfDay(new Date(endDate)),
      };
    }
    
    // Build sort object
    const sort = {};
    sort[sortField] = sortOrder === "asc" ? 1 : -1;

    // Get total count for pagination
    const totalCount = await Regularization.countDocuments(filter);

    const regularizations = await Regularization.find(filter)
      .sort(sort)
      .populate("approvedBy", "name")
      .skip(skip)
      .limit(limitNum);

    res.json({
      data: regularizations,
      pagination: {
        current: pageNum,
        pageSize: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching regularization requests",
      error: error.message,
    });
  }
};

exports.getUserRegularizationStats = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const stats = await Regularization.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          approved: {
            $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] }
          },
          pending: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] }
          },
          rejected: {
            $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] }
          }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: stats.length > 0 ? stats[0] : { total: 0, approved: 0, pending: 0, rejected: 0 }
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({
      success: false,
      message: "Error fetching regularization statistics",
      error: error.message,
    });
  }
};




// Cancel regularization request
exports.cancelRegularization = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;

    const regularization = await Regularization.findOneAndDelete({
      _id: id,
      userId,
      status: "pending", // Only allow cancel if status is pending
    });

    if (!regularization) {
      return res.status(404).json({
        success: false,
        message: "Request not found or cannot be cancelled",
      });
    }

    res.json({
      success: true,
      message: "Regularization request cancelled successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error cancelling regularization request",
      error: error.message,
    });
  }
};

// Admin approval/rejection
// Get all regularization requests (for admin)
exports.getAllRegularizations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      branchId,
      userId,
      startDate,
      endDate,
    } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (status) filter.status = status;
    if (userId) filter.userId = userId;



  if (branchId) {
  filter.userId = {
    $in: await Organization.distinct("user", { branch: branchId })
  };
}



    if (startDate && endDate) {
      filter.date = {
        $gte: startOfDay(new Date(startDate)),
        $lte: endOfDay(new Date(endDate)),
      };
    }

    const [regularizations, total] = await Promise.all([
      Regularization.find(filter)
        .populate({
          path: "userId",
          populate: {
            path: "EmployeeId",
            model: "EmployeeId", // optional if Mongoose can auto-detect
          },
        })
        .populate("approvedBy", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Regularization.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: regularizations,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
        limit: Number(limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching regularization requests",
      error: error.message,
    });
  }
};

// Update regularization status (admin)
exports.updateRegularizationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, approvedBy, rejectionReason } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be 'approved' or 'rejected'",
      });
    }

    const updateData = {
      status,
      approvedBy,
    };

    if (status === "rejected" && rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }

    
    const updatedRequest = await Regularization.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    )

      .populate("userId")
      .populate("approvedBy");

    if (status === "approved") {
      // Check if attendance already exists for this date
      const existingAttendance = await Attendance.findOne({
        userId: updatedRequest.userId._id,
        date: startOfDay(updatedRequest.date),
      });
 
      if (existingAttendance) {
        // Update existing attendance
        existingAttendance.checkInTime = updatedRequest.checkInTime;
        existingAttendance.checkOutTime = updatedRequest.checkOutTime;
        existingAttendance.status = "present";
        existingAttendance.isApproved = true;
        existingAttendance.approvedBy = approvedBy;
        existingAttendance.remarks = `Regularized: ${updatedRequest.remarks}`;

        // Calculate hours worked if both times exist
        if (updatedRequest.checkInTime && updatedRequest.checkOutTime) {
          const diffMs =
            new Date(updatedRequest.checkOutTime) -
            new Date(updatedRequest.checkInTime);
          existingAttendance.hoursWorked = diffMs / (1000 * 60 * 60); // Convert to hours
        }

        await existingAttendance.save();
      } else {
        // Create new attendance record
        const newAttendance = new Attendance({
          userId: updatedRequest.userId._id,
          date: startOfDay(updatedRequest.date),
          checkInTime: updatedRequest.checkInTime,
          checkOutTime: updatedRequest.checkOutTime,
          status: "present",
          isApproved: true,
          approvedBy: approvedBy,
          remarks: `Regularized: ${updatedRequest.remarks}`,
          ...(updatedRequest.checkInTime &&
            updatedRequest.checkOutTime && {
              hoursWorked:
                (new Date(updatedRequest.checkOutTime) -
                  new Date(updatedRequest.checkInTime)) /
                (1000 * 60 * 60),
            }),
        });

        await newAttendance.save();
      }
    }

    if (!updatedRequest) {
      return res.status(404).json({
        success: false,
        message: "Regularization request not found",
      });
    }

    res.json({
      success: true,
      data: updatedRequest,
      message: `Regularization request ${status} successfully`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating regularization status",
      error: error.message,
    });
  }
};
