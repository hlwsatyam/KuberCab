// controllers/attendanceController.js
const Attendance = require("../models/Attendance.js");
const mongoose = require("mongoose");
const createDynamicModel = require("../models/dynamicModel.js");
const Store = createDynamicModel("storelist", {});
const dayjs = require("dayjs");
const { startOfDay, endOfDay } = require("date-fns");
const utc = require("dayjs/plugin/utc");
const timezone = require("dayjs/plugin/timezone");
const isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
const isSameOrAfter = require("dayjs/plugin/isSameOrAfter");
const Organization = require("../models/Organization.js");
const Holiday = require("../models/Holiday.js");

const moment = require("moment-timezone");
const Subscription = require("../models/Subscription.js");
const { sendPushNotification, createNotification, sendLeaveNotification } = require("../helper/l1.js");
const User = require("../models/User.js");
const { leaveNotificationFromEmp } = require("../services/RejectionMail.js");
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
const today = moment().tz("Asia/Kolkata").startOf("day").toDate();
exports.getTodayAttendance = async (req, res) => {
  const { userId } = req.query;

  try {
    const istStart = moment().tz("Asia/Kolkata").startOf("day").toDate();
    const istEnd = moment().tz("Asia/Kolkata").endOf("day").toDate();

    const attendance = await Attendance.findOne({
      userId: userId,
      date: { $gte: istStart, $lt: istEnd },
    });
    res.json(attendance || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.checkIn = async (req, res) => {
 
  try {
 
    const istStart = moment().tz("Asia/Kolkata").startOf("day").toDate();
    const istEnd = moment().tz("Asia/Kolkata").endOf("day").toDate();
    const existing = await Attendance.findOne({
      userId: req.body.userId,
      date: { $gte: istStart, $lt: istEnd },
    });

    if (existing) {
      return res.status(400).json({ message: "Already checked in today" });
    }
    const userInfo = await User.findById(req.body.userId)
    if (!userInfo) {
      return res.status(400).json({ message: "You are Not Existed!" });
    }
      // 🔄 Update user with latest storeId
    if (
      !userInfo.Store ||
      userInfo.Store !== req.body.store
    ) {
      userInfo.Store = req.body.store;
      await userInfo.save();
    }
const today = moment().tz("Asia/Kolkata").startOf("day").toDate();
    const attendance = new Attendance({
      userId: req.body.userId,
   date: today,
      checkInImage: req.body.checkInImage,
      status: "present",
      checkInStore: req.body.store,
      checkInFD: req.body.isfcdetect,
      checkInTime:moment().tz("Asia/Kolkata").toDate() || req.body.checkInTime  ,
      location: req.body.location,
      checkInLocation: req.body.location,
      remarks: ` CheckIn Remark:${req.body.remarks}
  `,
    });
      await attendance.save()



    // Get store with cluster manager
    const storeInfoWithClusterManager = await Store.findOne({ StoreId: req?.body?.store }).populate("clustermanager");
    const storeInfoWithRegionalManager = await Store.findOne({ StoreId: req?.body?.store }).populate("regionalmanager");

    if (storeInfoWithClusterManager?.clustermanager?._id) {
      const subscribe = await Subscription.findOne({
        userId: storeInfoWithClusterManager.clustermanager._id,
      });

      if (subscribe) {
        await sendPushNotification(
          JSON.stringify({
            title: `Attendance Check-In`,
            body: `${userInfo?.firstName || "Someone"} checked in at store ${storeInfoWithClusterManager.StoreName}`,
            url: `attendance/myteams`,
          }),
          subscribe
        );
      }
    } else if(storeInfoWithRegionalManager?.regionalmanager?.id) {



   const subscribe = await Subscription.findOne({
        userId: storeInfoWithRegionalManager.regionalmanager._id,
      });

      if (subscribe) {
        await sendPushNotification(
          JSON.stringify({
            title: `Attendance Check-In`,
            body: `${userInfo?.firstName || "Someone"} checked in at store ${storeInfoWithRegionalManager.StoreName}`,
            url: `attendance/myteams`,
          }),
          subscribe
        );
      }


    }













    res.status(201).json(attendance);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};







exports.checkOut = async (req, res) => {
  try {
 
    const istStart = moment().tz("Asia/Kolkata").startOf("day").toDate();
    const istEnd = moment().tz("Asia/Kolkata").endOf("day").toDate();
    const attendance = await Attendance.findOne({
      userId: req.body.userId,
      date: { $gte: istStart, $lt: istEnd },
    }); 

    if (!attendance) {
      return res.status(400).json({ message: "Not checked in today" });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({ message: "Already checked out today" });
    }

const now = moment.tz("Asia/Kolkata");  
if (attendance.checkInTime) {
  const checkIn = moment(attendance.checkInTime).tz("Asia/Kolkata");
  const diffHours = now.diff(checkIn, "hours", true); 

  if (diffHours < 1) {
    return res.status(400).json({
      message: "You can check-out only after 1 hour of check-in. Contact 9896062723",
    });
  }
}

 
 
    const userInfo = await User.findById(req.body.userId)
    if (!userInfo) {
      return res.status(400).json({ message: "You are Not Existed!" });
    }


    if (
      !userInfo.Store ||
      userInfo.Store !== req.body.store
    ) {
      userInfo.Store = req.body.store;
      await userInfo.save();
    }


    // Get store with cluster manager
    const storeInfoWithClusterManager = await Store.findOne({ StoreId: req?.body?.store }).populate("clustermanager");
    const storeInfoWithRegionalManager = await Store.findOne({ StoreId: req?.body?.store }).populate("regionalmanager");

    if (storeInfoWithClusterManager?.clustermanager?._id) {
      const subscribe = await Subscription.findOne({
        userId: storeInfoWithClusterManager?.clustermanager?._id,
      });

      if (subscribe) {
        await sendPushNotification(
          JSON.stringify({
            title: `Attendance Check-Out`,
            body: `${userInfo?.firstName || "Someone"} checked out at store ${storeInfoWithClusterManager.StoreName}`,
            url: `attendance/myteams`,
          }),
          subscribe
        );
      }
    }
   else if (storeInfoWithRegionalManager?.regionalmanager?._id) {
      const subscribe = await Subscription.findOne({
        userId: storeInfoWithRegionalManager?.regionalmanager?._id,
      });

      if (subscribe) {
        await sendPushNotification(
          JSON.stringify({
            title: `Attendance Check-Out`,
            body: `${userInfo?.firstName || "Someone"} checked out at store ${storeInfoWithRegionalManager.StoreName}`,
            url: `attendance/myteams`,
          }),
          subscribe
        );
      }
    }
 


 





    const checkOutTime =  moment().tz("Asia/Kolkata").toDate() || req.body.checkOutTime ;
    attendance.checkOutTime = checkOutTime;
    attendance.checkOutFD = req.body.isfcdetect;
    attendance.checkOutStore = req.body.store;
    attendance.isApproved = true;
    attendance.checkOutLocation = req.body.location;
    attendance.remarks += ` , CheckOut Remark:${req.body.remarks}`;
    attendance.checkOutImage = req.body.checkOutImage;
    if (
      attendance.checkInTime &&
      !isNaN(new Date(attendance.checkInTime)) &&
      !isNaN(new Date(checkOutTime))
    ) {
      const checkIn = new Date(attendance.checkInTime);
      const checkOut = new Date(checkOutTime);
      const diffMs = checkOut - checkIn;

      if (!isNaN(diffMs)) {
        attendance.hoursWorked = diffMs / (1000 * 60 * 60);
      } else {
        attendance.hoursWorked = 0;
      }
    } else {
      attendance.hoursWorked = 0;
    }

    await attendance.save();
    res.json(attendance);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};




exports.getHistory = async (req, res) => {

  try {
    const {
      startDate,
      endDate,
      userId,
      page = 1,
      limit = 10,
      status,
      isApproved
    } = req.query;

    // Validate required parameters
    if (!startDate || !endDate || !userId) {
      return res.status(400).json({
        message: "startDate, endDate, and userId are required"
      });
    }

    // Validate userId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId format" });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build filter object
    const filter = {
      userId: userId,
      date: {
        $gte: moment.tz(startDate, "Asia/Kolkata").startOf("day").toDate(),
        $lte: moment.tz(endDate, "Asia/Kolkata").endOf("day").toDate()
      }
    };

    // Add status filter if provided
    if (status && status !== "null") {
      filter.status = status;
    } else {
      filter.status = { $in: ["present", "absent"] };
    }

    // Add approval filter if provided
    if (isApproved && isApproved !== 'null' && isApproved != 'undefined') {
      filter.isApproved = isApproved === 'true';
    }

    // Get total count for pagination
    const totalCount = await Attendance.countDocuments(filter);

    // Get paginated data
    const attendances = await Attendance.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate("approvedBy", "name email")
      .populate("checkedBy", "name email");

    // Calculate statistics
    const stats = await calculateStats(filter);

    res.json({
      data: attendances,
      pagination: {
        current: pageNum,
        pageSize: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum),
      },
      stats: stats
    });
  } catch (err) {
    console.error("Error fetching attendance history:", err);
    res.status(500).json({ message: "Server error while fetching attendance history" });
  }

};
async function calculateStats(filter) {
  try {
    const allRecords = await Attendance.find(filter);

    const presentCount = allRecords.filter(item => item.status === "present").length;
    const absentCount = allRecords.filter(item => item.status === "absent").length;
    const leaveCount = allRecords.filter(item => item.status === "leave").length;
    const halfDayCount = allRecords.filter(item => item.status === "half-day").length;

    const approvedCount = allRecords.filter(item => item.isApproved).length;
    const pendingCount = allRecords.filter(item => !item.isApproved).length;

    // Calculate total hours worked
    const totalHours = allRecords.reduce((sum, item) => {
      return sum + (item.hoursWorked || 0);
    }, 0);

    return {
      presentCount,
      absentCount,
      leaveCount,
      halfDayCount,
      approvedCount,
      pendingCount,
      totalHours: parseFloat(totalHours.toFixed(2)),
      totalRecords: allRecords.length
    };
  } catch (error) {
    console.error("Error calculating stats:", error);
    return null;
  }
}
exports.getAttendanceRecords = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      isApproved,
      startDate,
      branchId,
      endDate,
      search,
    } = req.query;
    const skip = (page - 1) * limit;


    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (isApproved) filter.isApproved = isApproved == "true" ? true : false;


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
 







    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .populate({
          path: "userId",
          populate: [
            {
              path: "EmployeeId", // Nested populate under userId
              model: "EmployeeId", // optional if not detected
            },

            {
              path: "Profile",
              model: "Profile", // optional if clear
            },
          ],
        })

        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Attendance.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: records,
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
      message: "Error fetching attendance records",
      error: error.message,
    });
  }
};

// Update attendance status
exports.updateAttendanceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedRecord = await Attendance.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate("userId", "name");

    if (!updatedRecord) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.json({
      success: true,
      data: updatedRecord,
      message: `Attendance status updated to ${status}`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating attendance status",
      error: error.message,
    });
  }
};



 

// exports.getHistoryByMonthly = async (req, res) => {
//   try {
//     const { userId, month } = req.query;
 

//     // Validate inputs
//     if (!mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid user ID",
//       });
//     }

//     // Validate month format (YYYY-MM)
//     if (!moment(month, "YYYY-MM", true).isValid()) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid month format. Use YYYY-MM",
//       });
//     }

//     // Calculate start and end of month in UTC
//     const startDate = moment(month, "YYYY-MM").startOf("month").toDate();
//     const endDate = moment(month, "YYYY-MM").endOf("month").toDate();

 

//     // Get all attendance records for the month
//     const attendances = await Attendance.find({
//       userId,
//       date: {
//         $gte: startDate,
//         $lte: endDate,
//       },
//     }).sort({ date: 1 });

//     // Format response for calendar view
//     const formattedAttendances = attendances.map((attendance) => ({
//       _id: attendance._id,
//       date: attendance.date,
//       status: attendance.status,
//       checkInTime: attendance.checkInTime,
//       checkOutTime: attendance.checkOutTime,
//       hoursWorked: attendance.hoursWorked,
//       location: attendance.location,
//       remarks: attendance.remarks,
//       isApproved: attendance.isApproved,
//       leaveType: attendance.leaveType,
//     }));

//     res.json({
//       success: true,
//       data: formattedAttendances,
//     });
//   } catch (err) {
//     console.error("Error fetching monthly attendance:", err);
//     res.status(500).json({
//       success: false,
//       message: "Server error while fetching monthly attendance",
//       error: err.message,
//     });
//   }
// };






 
 




exports.getHistoryByMonthly = async (req, res) => {
  try {
    const { userId, month } = req.query;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    if (!moment(month, "YYYY-MM", true).isValid()) {
      return res.status(400).json({ success: false, message: "Invalid month format" });
    }

const startDate = moment.tz(month, "YYYY-MM", "Asia/Kolkata").startOf("month").toDate();
const endDate = moment.tz(month, "YYYY-MM", "Asia/Kolkata").endOf("month").toDate();

    // Get user with org details
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const userOrg = await Organization.findOne({ user: userId });
    if (!userOrg) return res.status(404).json({ success: false, message: "Org details not found" });

    // Parallel fetch
    const [attendances, holidays] = await Promise.all([
      Attendance.find({ userId, date: { $gte: startDate, $lte: endDate } }).sort({ date: 1 }),
      Holiday.find({
        date: { $gte: startDate, $lte: endDate },
        isActive: true,
        $or: [
         
          { "scope.type": "branch", "scope.branches": userOrg.branch },
          { "scope.type": "department", "scope.departments": userOrg.department },
          { "scope.type": "role", "scope.roles": userOrg.role }
        ]
      }).sort({ date: 1 })
    ]);
 
    // Merge data
    const mergedData = [
      ...attendances.map(a => ({ ...a.toObject(), type: "attendance" })),
      ...holidays.map(h => ({ 
       ...h.toObject(), type: "holiday"
      }))
    ].sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json({ success: true, data: mergedData });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};














exports.getMonthlySummary = async (req, res) => {
  try {
    const { userId, month } = req.query;

    // Validate inputs
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!dayjs(month, "YYYY-MM", true).isValid()) {
      return res.status(400).json({
        success: false,
        message: "Invalid month format. Use YYYY-MM",
      });
    }

    // Calculate date range
    const startDate = dayjs.utc(month).startOf("month");
    const endDate = dayjs.utc(month).endOf("month");
    const daysInMonth = endDate.date();
    const timezone = "Asia/Kolkata"; // Set your preferred timezone

    // Get all attendance records
    const attendances = await Attendance.find({
      userId,
      date: {
        $gte: startDate.toDate(),
        $lte: endDate.toDate(),
      },
    });

    // Initialize counters
    const summary = {
      present: 0,
      absent: 0,
      leave: 0,
      casualLeave: 0,
      halfDay: 0,
      holidays: 0,
      workingDays: 0,
      totalHours: 0,
      averageHours: 0,
    };

    // Process each day of the month
    const dailyData = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = startDate.date(day);
      const isWeekend = [0, 6].includes(currentDate.day());

      const attendanceRecord = attendances.find((record) =>
        dayjs(record.date).isSame(currentDate, "day")
      );

      const dayData = {
        date: currentDate.toDate(),
        dayOfWeek: currentDate.format("dddd"),
        isWeekend,
        status: isWeekend ? "weekend" : attendanceRecord?.status || "absent",
        checkInTime: attendanceRecord?.checkInTime || null,
        checkOutTime: attendanceRecord?.checkOutTime || null,
        hoursWorked: attendanceRecord?.hoursWorked || 0,
        location: attendanceRecord?.location || null,
        remarks: attendanceRecord?.remarks || null,
        isApproved: attendanceRecord?.isApproved || false,
        leaveType: attendanceRecord?.leaveType || null,
      };

      // Update summary counters
      if (isWeekend) {
        summary.holidays++;
      } else {
        switch (dayData.status) {
          case "present":
            summary.present++;
            summary.workingDays++;
            summary.totalHours += dayData.hoursWorked;
            break;
          case "half-day":
            summary.halfDay++;
            summary.workingDays += 0.5;
            summary.totalHours += dayData.hoursWorked;
            break;
          case "Casual Leave":
            summary.casualLeave++;
            summary.leave++;
            break;
          case "leave":
            summary.leave++;
            break;
          case "absent":
            summary.absent++;
            break;
        }
      }

      dailyData.push(dayData);
    }

    // Calculate averages
    if (summary.workingDays > 0) {
      summary.averageHours = summary.totalHours / summary.workingDays;
    }

    // Calculate attendance percentage (excluding weekends)
    const totalWorkingDays = daysInMonth - summary.holidays;
    const attendancePercentage =
      totalWorkingDays > 0
        ? ((summary.present + summary.halfDay * 0.5) / totalWorkingDays) * 100
        : 0;

    res.json({
      success: true,
      data: {
        month: startDate.format("MMMM YYYY"),
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        timezone,
        summary: {
          ...summary,
          attendancePercentage: parseFloat(attendancePercentage.toFixed(2)),
          totalWorkingDays,
        },
        dailyData,
      },
    });
  } catch (err) {
    console.error("Error generating monthly summary:", err);
    res.status(500).json({
      success: false,
      message: "Server error while generating monthly summary",
      error: err.message,
    });
  }
};
exports.updateAttendance = async (req, res) => {

  try {
    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      { ...req.body, isApproved: true },

      {
        new: true,
      }
    );

    if (!attendance) {
      return res.status(404).json({ message: "Attendance not found" });
    }

    res.status(200).json({ message: "Updated" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

 


exports.requestLeave = async (req, res) => {
  try {
    const { date, userId, leaveType, remarks } = req.body;
const mDate = moment.tz(date, "Asia/Kolkata");

const istStart = mDate.clone().startOf("day").toDate();
const istEnd = mDate.clone().endOf("day").toDate();

const todayStart = moment().tz("Asia/Kolkata").startOf("day").toDate();
if (istStart < todayStart) {
  return res.status(400).json({ message: "Cannot mark attendance for past dates" });
}

    // ✅ check duplicate attendance
    // const existing = await Attendance.findOne({ userId, date: new Date(date) });
  const existing = await Attendance.findOne({ userId, date: { $gte: istStart, $lt: istEnd }, });
    if (existing) {
      return res.status(400).json({ message: "Attendance already exists for this date" });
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
      receiver = storeDetails.regionalmanager?.Organization?.department?.head;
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
      receiver = storeDetails?.clustermanager ||  storeDetails?.regionalmanager  ;
    } 

    if (receiver) {
      await sendLeaveNotification(userInfo, receiver, req.body);
    }







    



 













































 


 
    // ✅ save attendance
    const attendance = new Attendance({
      userId,
      date: new Date(date),
      status: "pending",
      leaveType,
      remarks
    }); 

    await attendance.save();
    res.status(201).json(attendance);
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: err.message });
  }
};

















exports.getLeaves = async (req, res) => {
  try {
    const { userId, page = 1, limit = 10 } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Get total count for pagination
    const totalCount = await Attendance.countDocuments({
      userId: userId,
      status: { $in: ["pending", "approved", "rejected"] },
    });

    const leaves = await Attendance.find({
      userId: userId,
      status: { $in: ["pending", "approved", "rejected"] },
    })
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNum);

    res.json({
      data: leaves,
      pagination: {
        current: pageNum,
        pageSize: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};








exports.cancelLeave = async (req, res) => {
  try {
    const attendance = await Attendance.findOneAndDelete({
      _id: req.params.id,
      userId: req.query.userId,
      status: "pending",
    });

    if (!attendance) {
      return res
        .status(404)
        .json({ message: "Pending leave request not found" });
    }

    res.json({ message: "Leave request cancelled" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
 


exports.getReport = async (req, res) => {
  try {
    const { startDate, userId, endDate, page = 1, limit = 12 } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Get all attendances in the date range
    const attendances = await Attendance.find({
      userId: userId,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    });

    // Calculate summary for the entire period
    const summary = {
      present: 0,
      absent: 0,
      leave: 0,
      workingDays: 0,
      attendancePercentage: 0,
    };

    attendances.forEach((att) => {
      if (att.status === "present") summary.present++;
      else if (att.status === "absent") summary.absent++;
      else if (["pending", "approved", "rejected"].includes(att.status)) summary.leave++;
    });

    summary.workingDays = summary.present + summary.absent + summary.leave;
    if (summary.workingDays > 0) {
      summary.attendancePercentage = (summary.present / summary.workingDays) * 100;
    }

    // Calculate monthly breakdown with pagination
    const monthlyReports = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Group attendances by month
    const attendancesByMonth = {};
    attendances.forEach((att) => {
      const monthYear = new Date(att.date).toISOString().slice(0, 7); // Format: YYYY-MM
      if (!attendancesByMonth[monthYear]) {
        attendancesByMonth[monthYear] = [];
      }
      attendancesByMonth[monthYear].push(att);
    });

    // Get all months and sort them
    const allMonths = Object.keys(attendancesByMonth).sort().reverse();

    // Apply pagination to months
    const paginatedMonths = allMonths.slice(skip, skip + limitNum);

    // Process each paginated month
    for (const monthYear of paginatedMonths) {
      const monthlyAttendances = attendancesByMonth[monthYear];
      const monthSummary = {
        month: new Date(`${monthYear}-01`), // First day of the month
        present: 0,
        absent: 0,
        leave: 0,
        workingDays: 0,
        attendancePercentage: 0,
      };

      monthlyAttendances.forEach((att) => {
        if (att.status === "present") monthSummary.present++;
        else if (att.status === "absent") monthSummary.absent++;
        else if (["pending", "approved", "rejected"].includes(att.status)) monthSummary.leave++;
      });

      monthSummary.workingDays = monthSummary.present + monthSummary.absent + monthSummary.leave;
      if (monthSummary.workingDays > 0) {
        monthSummary.attendancePercentage = (monthSummary.present / monthSummary.workingDays) * 100;
      }

      monthlyReports.push(monthSummary);
    }

    // Sort monthly reports chronologically (newest first)
    monthlyReports.sort((a, b) => b.month - a.month);

    res.json({
      summary,
      monthlyReports,
      pagination: {
        current: pageNum,
        pageSize: limitNum,
        total: allMonths.length,
        totalPages: Math.ceil(allMonths.length / limitNum)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};