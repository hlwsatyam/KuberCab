const Notification = require("../models/Notification");
const webpush = require("web-push");
const { leaveNotificationFromEmp, RegulizationNotificationFromEmp, sendManpowerRequestReminder, sendManagerConfirmationEmail } = require("../services/RejectionMail");
const Subscription = require("../models/Subscription");
 
const buildSearchQuery = (search) => {
  if (!search) return {};

  const searchRegex = { $regex: search, $options: "i" };

  return {
    $or: [
      { email: searchRegex },
      { firstName: searchRegex },
      { lastName: searchRegex },
      { contactNumber: searchRegex },
      



     {
        $expr: {
          $regexMatch: {
            input: { $concat: ["$firstName", " ", "$lastName"] }, // full name
            regex: search,
            options: "i",
          },
        },
      },







    ],
  };
};

const buildSortCriteria = (sortBy, sortOrder) => {
  const sortOptions = {
    name: { "Profile.firstName": sortOrder, "Profile.lastName": sortOrder },
    email: { email: sortOrder },
    status: { status: sortOrder },
    dateOfJoining: { dateOfJoining: sortOrder },
    default: { createdAt: sortOrder },
  };

  return sortOptions[sortBy] || sortOptions.default;
};

const createNotification = async (notificationData) => {
  try {
    const notification = new Notification({
      receiver: notificationData?.receiver,
      sender: notificationData?.sender,
      title: notificationData?.title,
      message: notificationData?.message,
      type: notificationData.type || "info",
      link: notificationData?.link,
      isRead: false,
      createdAt: new Date(),
    });

    await notification.save();
    console.log("Notification created successfully:", notification);
    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
};

const sendPushNotification = async (  payload,  subscription) => {
  try {
  
    // Validate subscription
    if (!subscription || !subscription.endpoint) {
      console.error("Invalid subscription object");
      return { status: "rejected", error: "Invalid subscription" };
    }

    // Ensure payload is stringified if it's an object
    const notificationPayload =
      typeof payload === "string" ? payload : JSON.stringify(payload);

    // Send notification
    await webpush.sendNotification(subscription, notificationPayload);

    console.log(
      `Push notification sent successfully to ${subscription.endpoint}`
    );
    return {
      status: "fulfilled",
      subscription,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    console.error("Error sending push notification:", err);

    return {
      status: "rejected",
    };
  }
};




 









const sendLeaveNotification = async (
  sender,           
  receiver,        
  attendance   
) => {
  try {
    // Call leaveNotificationFromEmp
    await leaveNotificationFromEmp(
      attendance ,
       
       receiver,
      sender, 
    
    );
 
    // Save notification in DB
    await createNotification({
      receiver: receiver._id,
      sender:sender._id,
      title: "Leave Request",
      message: `${sender.firstName} ${sender.lastName} has requested leave on ${new Date(attendance.date).toLocaleDateString()}`,
      type: "info",
      link: `attendance/myteams`
    });

    // Send push notification if subscribed
    const subscribe = await Subscription.findOne({ userId: receiver._id });
    if (subscribe) {
      await sendPushNotification(
        JSON.stringify({
          title: "New Leave Request!",
          body: `${sender?.firstName} ${sender?.lastName} has requested leave`,
          url: `attendance/myteams`
        }),
        subscribe
      );
    }
  } catch (error) {
    console.error("Error in sendLeaveNotification:", error);
  }
};





const sendRegulizationNotification = async (
  sender,           
  receiver,        
  attendance   
) => {
  try {
    // Call leaveNotificationFromEmp
    await RegulizationNotificationFromEmp(
      attendance ,
       
       receiver,
      sender 
    
    );
 
    // Save notification in DB
    await createNotification({
      receiver: receiver._id,
      sender:sender._id,
      title: "Regulization Request",
      message: `${sender.firstName} ${sender.lastName} has requested Regulization on ${new Date(attendance.date).toLocaleDateString()}`,
      type: "info",
      link: `attendance/myteams`
    }); 

    // Send push notification if subscribed
    const subscribe = await Subscription.findOne({ userId: receiver._id });
    if (subscribe) {
      await sendPushNotification(
        JSON.stringify({
          title: "New Regulization Request!",
          body: `${sender?.firstName} ${sender?.lastName} has requested Regulization`,
          url: `attendance/myteams`
        }),
        subscribe
      );
    }
  } catch (error) {
    console.error("Error in sendLeaveNotification:", error);
  }
};

















// Enhanced function to send to multiple subscriptions with batching
const sendBulkPushNotifications = async (subscriptions, payload) => {
  const results = [];
  const batchSize = 100; // Process in batches to avoid memory issues
  const totalBatches = Math.ceil(subscriptions.length / batchSize);

  for (let i = 0; i < totalBatches; i++) {
    const batchStart = i * batchSize;
    const batchEnd = batchStart + batchSize;
    const batch = subscriptions.slice(batchStart, batchEnd);

    const batchResults = await Promise.allSettled(
      batch.map((sub) => sendPushNotification(sub, payload))
    );

    results.push(...batchResults);

    // Small delay between batches to avoid rate limiting
    if (i < totalBatches - 1) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return {
    total: subscriptions.length,
    fulfilled: results.filter((r) => r.status === "fulfilled").length,
    rejected: results.filter((r) => r.status === "rejected").length,
    results,
  };
};


const moment = require("moment-timezone");
const Holiday = require("../models/Holiday");
const User = require("../models/User");
const Attendance = require("../models/Attendance");
const CompOff = require("../models/CompOff");
const { createDynamicModel } = require("../models/DynamicUniversal");

 function countSundays( year, month) {
  const today = moment.tz(   "Asia/Kolkata").startOf("day");
  const daysInMonth = moment.tz(`${year}-${month}`, "Asia/Kolkata").daysInMonth();

  let sundays = 0;

  for (let day = today.date(); day <= daysInMonth; day++) {
    const m = moment.tz(`${year}-${month}-${day}`, "YYYY-M-D", "Asia/Kolkata");
    if (m.day() === 0) sundays++; // Sunday = 0
  }

  return sundays;
}

const expireOldHolidays = async () => {
  try {
    const today = moment.tz("Asia/Kolkata").startOf("day").toDate();

    const result = await Holiday.updateMany(
      { date: { $lt: today }, isExpired: false },
      { $set: { isExpired: true , isActive:   false } }
    );

    console.log(
      `[Holiday Expiry] ${result.modifiedCount} holiday(s) expired as of ${today}`
    );
  } catch (err) {
    console.error("Error expiring holidays:", err);
  }
};









 
 

// const dailyCheckCO = async () => {
//   try {
//     console.log('🚀 Starting Daily Comp-Off Adjustment at:', moment().tz("Asia/Kolkata").format('YYYY-MM-DD HH:mm:ss'));
    
//     // Current date in Indian timezone
//     const currentDate = moment().tz("Asia/Kolkata");
//     const yesterday = currentDate.clone().subtract(1, 'day');
    
//     // Date range: 1st of month to yesterday
//     const firstDayOfMonth = currentDate.clone().startOf('month');
//     const startDate = firstDayOfMonth;
//     const endDate = yesterday;
    
//     const year = currentDate.year();
//     const month = currentDate.month() + 1;

//     console.log(`📅 Processing dates from: ${startDate.format('DD-MM-YYYY')} to ${endDate.format('DD-MM-YYYY')}`);
//     console.log(`📊 Year: ${year}, Month: ${month}`);

//     // Generate all dates from 1st to yesterday
//     const targetDates = [];
//     let currentDateInLoop = startDate.clone();
    
//     while (currentDateInLoop.isSameOrBefore(endDate)) {
//       targetDates.push(currentDateInLoop.toDate());
//       currentDateInLoop = currentDateInLoop.add(1, 'day');
//     }

//     console.log(`📆 Total dates to process: ${targetDates.length}`);

//     // 1. Find active users with store
//     const users = await User.find({ 
//       isActive: true,
//       Store: { $exists: true, $ne: "" } 
//     }).lean();

//     console.log(`👥 Found ${users.length} active users with store`);

//     let totalAbsentDaysAdded = 0;
//     let totalSkippedDueToNoLeaves = 0;
//     let processedUsers = 0;

//     for (const user of users) {
//       processedUsers++;
//       console.log(`\n👤 Processing user: ${user.firstName} (${processedUsers}/${users.length})`);
      
//       // Get or create CompOff for current month
//       let compOff = await CompOff.findOne({
//         userId: user._id,
//         year: year,
//         month: month
//       });

    

//       // Check available leaves
//       const availableLeaves = compOff.totalLeaves - compOff.usedLeaves.length;
      
//       if (availableLeaves <= 0) {
//         console.log(`⏭️ Skipping ${user.firstName} - No available leaves (${availableLeaves})`);
//         totalSkippedDueToNoLeaves++;
//         continue; // Skip to next user
//       }

//       console.log(`📊 Available leaves for ${user.firstName}: ${availableLeaves}`);

//       // 3. Find user's attendance for the date range
//       const userAttendance = await Attendance.find({
//         userId: user._id,
//         date: { 
//           $gte: startDate.toDate(),
//           $lte: endDate.toDate()
//         }
//       }).lean();

//       // 4. Find absent dates
//       const absentDates = [];
      
//       for (const date of targetDates) {
//         // Stop if no leaves left
//         if (absentDates.length >= availableLeaves) {
//           console.log(`🛑 No leaves left for ${user.firstName}, stopping...`);
//           break;
//         }

//         const dateMoment = moment(date).tz("Asia/Kolkata");
//         const attendanceOnDate = userAttendance.find(att => 
//           moment(att.date).tz("Asia/Kolkata").isSame(dateMoment, 'day')
//         );
        
//         // Check if already in usedLeaves
//         const alreadyInUsedLeaves = compOff.usedLeaves.some(usedLeave => 
//           moment(usedLeave.date).tz("Asia/Kolkata").isSame(dateMoment, 'day')
//         );

//         if (alreadyInUsedLeaves) {
//           console.log(`✅ Already processed: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
//           continue;
//         }
        
//         // Check if absent
//         if (!attendanceOnDate) {
//           // No attendance record found
//           absentDates.push(date);
//           console.log(`❌ No record: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
//         } else if (attendanceOnDate.status === "absent") {
//           // Marked as absent
//           absentDates.push(date);
//           console.log(`❌ Marked absent: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
//         } else if (attendanceOnDate.leaveType && attendanceOnDate.isApproved) {
//           // Approved leave
//           absentDates.push(date);
//           console.log(`🏖️ Approved leave: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
//         } else {
//           console.log(`✅ Present: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
//         }
//       }

//       // 5. Add absent dates to CompOff (limited by available leaves)
//       const datesToAdd = absentDates.slice(0, availableLeaves);
      
//       if (datesToAdd.length > 0) {
//         for (const date of datesToAdd) {
//           compOff.usedLeaves.push({ 
//             date: date 
//           });
//         }
        
//         await compOff.save();
//         totalAbsentDaysAdded += datesToAdd.length;
        
//         console.log(`📝 Added ${datesToAdd.length} absent days for ${user.firstName}`);
//         datesToAdd.forEach(date => {
//           console.log(`   - ${moment(date).format('DD-MM-YYYY')}`);
//         });
//       } else {
//         console.log(`➖ No new absent days for ${user.firstName}`);
//       }
//     }

//     console.log('\n🎉 Daily Comp-Off Adjustment Completed!');
//     console.log(`📊 Summary:`);
//     console.log(`   Processed Users: ${processedUsers}`);
//     console.log(`   Absent Days Added: ${totalAbsentDaysAdded}`);
//     console.log(`   Skipped (No Leaves): ${totalSkippedDueToNoLeaves}`);
//     console.log(`   Date Range: ${startDate.format('DD-MM-YYYY')} to ${endDate.format('DD-MM-YYYY')}`);

  

//   } catch (err) {
//     console.error('❌ Error in dailyCheckCO:', err);
 
//   }
// };





const dailyCheckCO = async () => {
  try {
    console.log('🚀 Starting Daily Comp-Off Adjustment at:', moment().tz("Asia/Kolkata").format('YYYY-MM-DD HH:mm:ss'));

    // Current date in Indian timezone
    const currentDate = moment().tz("Asia/Kolkata");
    const yesterday = currentDate.clone().subtract(1, 'day');

    // Date range: 1st of month to yesterday
    const firstDayOfMonth = currentDate.clone().startOf('month');
    const startDate = firstDayOfMonth;
    const endDate = yesterday;

    const year = currentDate.year();
    const month = currentDate.month() + 1;

    console.log(`📅 Processing dates from: ${startDate.format('DD-MM-YYYY')} to ${endDate.format('DD-MM-YYYY')}`);
    console.log(`📊 Year: ${year}, Month: ${month}`);

    // Generate all dates from 1st to yesterday
    const targetDates = [];
    let currentDateInLoop = startDate.clone();

    while (currentDateInLoop.isSameOrBefore(endDate)) {
      targetDates.push(currentDateInLoop.toDate());
      currentDateInLoop = currentDateInLoop.add(1, 'day');
    }

    console.log(`📆 Total dates to process: ${targetDates.length}`);

    // 1. Find active users with store
    const users = await User.find({ 
      isActive: true,
      Store: { $exists: true, $ne: "" } 
    }).lean();

    console.log(`👥 Found ${users.length} active users with store`);

    let totalAbsentDaysAdded = 0;
    let totalSkippedDueToNoLeaves = 0;
    let totalWrongLeavesRemoved = 0;
    let processedUsers = 0;

    for (const user of users) {
      processedUsers++;
      console.log(`\n👤 Processing user: ${user.firstName} (${processedUsers}/${users.length})`);
      
      // Get or create CompOff for current month
      let compOff = await CompOff.findOne({
        userId: user._id,
        year: year,
        month: month
      });

      if (!compOff) {
        console.log(`⚠️ No CompOff found for ${user.firstName}, skipping...`);
        continue;
      }

      // 2. Get attendance records for date range
      const userAttendance = await Attendance.find({
        userId: user._id,
        date: { 
          $gte: startDate.toDate(),
          $lte: endDate.toDate()
        }
      }).lean();

      // 🔥 Step A: Reconcile already usedLeaves (Remove wrong leaves if day is present)
      let beforeCount = compOff.usedLeaves.length;
      compOff.usedLeaves = compOff.usedLeaves.filter(leave => {
        const att = userAttendance.find(att =>
          moment(att.date).tz("Asia/Kolkata").isSame(moment(leave.date).tz("Asia/Kolkata"), 'day')
        );
        // If attendance exists and is present → remove this leave
        if (att && att.status === "present") {
          console.log(`♻️ Reverted leave for ${user.firstName} on ${moment(leave.date).format("DD-MM-YYYY")} (was present)`);
          totalWrongLeavesRemoved++;
          return false; // remove
        }
        return true; // keep
      });
      if (compOff.usedLeaves.length !== beforeCount) {
        await compOff.save();
      }

      // 3. Check available leaves
      const availableLeaves = compOff.totalLeaves - compOff.usedLeaves.length;
      
      if (availableLeaves <= 0) {
        console.log(`⏭️ Skipping ${user.firstName} - No available leaves (${availableLeaves})`);
        totalSkippedDueToNoLeaves++;
        continue; // Skip to next user
      }

      console.log(`📊 Available leaves for ${user.firstName}: ${availableLeaves}`);

      // 4. Find absent dates
      const absentDates = [];
      
      for (const date of targetDates) {
        // Stop if no leaves left
        if (absentDates.length >= availableLeaves) {
          console.log(`🛑 No leaves left for ${user.firstName}, stopping...`);
          break;
        }

        const dateMoment = moment(date).tz("Asia/Kolkata");
        const attendanceOnDate = userAttendance.find(att => 
          moment(att.date).tz("Asia/Kolkata").isSame(dateMoment, 'day')
        );
        
        // Check if already in usedLeaves
        const alreadyInUsedLeaves = compOff.usedLeaves.some(usedLeave => 
          moment(usedLeave.date).tz("Asia/Kolkata").isSame(dateMoment, 'day')
        );

        if (alreadyInUsedLeaves) {
          console.log(`✅ Already processed: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
          continue;
        }
        
        // Check if absent
        if (!attendanceOnDate) {
          absentDates.push(date);
          console.log(`❌ No record: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
        } else if (attendanceOnDate.status === "absent") {
          absentDates.push(date);
          console.log(`❌ Marked absent: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
        } else if (attendanceOnDate.leaveType && attendanceOnDate.isApproved) {
          absentDates.push(date);
          console.log(`🏖️ Approved leave: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
        } else {
          console.log(`✅ Present: ${user.firstName} - ${dateMoment.format('DD-MM-YYYY')}`);
        }
      }

      // 5. Add absent dates to CompOff (limited by available leaves)
      const datesToAdd = absentDates.slice(0, availableLeaves);
      
      if (datesToAdd.length > 0) {
        for (const date of datesToAdd) {
          compOff.usedLeaves.push({ date: date });
        }
        
        await compOff.save();
        totalAbsentDaysAdded += datesToAdd.length;
        
        console.log(`📝 Added ${datesToAdd.length} absent days for ${user.firstName}`);
        datesToAdd.forEach(date => {
          console.log(`   - ${moment(date).format('DD-MM-YYYY')}`);
        });
      } else {
        console.log(`➖ No new absent days for ${user.firstName}`);
      }
    }

    console.log('\n🎉 Daily Comp-Off Adjustment Completed!');
    console.log(`📊 Summary:`);
    console.log(`   Processed Users: ${processedUsers}`);
    console.log(`   Absent Days Added: ${totalAbsentDaysAdded}`);
    console.log(`   Wrong Leaves Reverted: ${totalWrongLeavesRemoved}`);
    console.log(`   Skipped (No Leaves): ${totalSkippedDueToNoLeaves}`);
    console.log(`   Date Range: ${startDate.format('DD-MM-YYYY')} to ${endDate.format('DD-MM-YYYY')}`);

  } catch (err) {
    console.error('❌ Error in dailyCheckCO:', err);
  }
};


const axios=require('axios');
const { ExternalConfig } = require("./externalVariableConfig");
const managerCandidateRequests = require("../models/ManagerCandidateRequest");

 const dailyCheck1RXItem = async () => {
  try {
    const response = await axios.get(`${ExternalConfig.storeFetchAPI}/localapi/api/items/cocoRate`);
    const data = response.data;

    if (!Array.isArray(data)) {
      console.error("❌ API response is not an array");
      return;
    }

    if (data.length === 0) {
      console.warn("⚠️ No items data received");
      return;
    }

    // Create model dynamically
    const collectionName = "ZeelabItems";
    const Model = createDynamicModel(collectionName, data[0]);

    // Prepare bulk operations
    const bulkOps = data.map(item => ({
      updateOne: {
        filter: { ItemCode: item.ItemCode },  // unique field
        update: { $set: item },
        upsert: true
      }
    }));
 
    // Run all updates in one go
    const result = await Model.bulkWrite(bulkOps);

    console.log(`✅ Bulk saved items into "${collectionName}"`);
    console.log(`   Matched: ${result.matchedCount}, Upserted: ${result.upsertedCount}, Modified: ${result.modifiedCount}`);
  } catch (err) {
    console.error("❌ Error fetching/inserting 1rx items:", err.message);
  }
};








 




 

const checkAndSendReminderEmails = async () => {
  try {
    const currentTime = moment().tz('Asia/Kolkata');
    console.log(`Running manpower request reminder cron job at: ${currentTime.format('DD/MM/YYYY HH:mm:ss')} IST`);
    
    const pendingRequests = await managerCandidateRequests.find({
      status: { $in: ['pending', 'approved'] }
    }).populate('firstManager updatedBy managerId', 'email firstName lastName'); // managerId bhi populate karo
    
    let remindersSent = 0;
    let confirmationsSent = 0;
    
    for (const request of pendingRequests) {
      const createdAt = moment(request.createdAt).tz('Asia/Kolkata');
      const currentDate = moment().tz('Asia/Kolkata');
      const daysDiff = currentDate.diff(createdAt, 'days');
      
      const urgencyConfig = {
        high: 2,
        medium: 5, 
        low: 7
      };
      
      const daysRequired = urgencyConfig[request.urgency] || 5;
      
      if (daysDiff >= daysRequired) {
        const recipients = [];
        const recipientEmails = [];
        
        // Add firstManager if exists
        if (request.firstManager && request.firstManager.email) {
          recipients.push(request.firstManager);
          recipientEmails.push(request.firstManager.email);
        }
        
        // Add updatedBy if different from firstManager
        if (request.updatedBy && request.updatedBy.email && 
            (!request.firstManager || 
             request.firstManager._id.toString() !== request.updatedBy._id.toString())) {
          recipients.push(request.updatedBy);
          recipientEmails.push(request.updatedBy.email);
        }
        
        if (recipients.length > 0) {
          // 1. Pehle relevant logon ko reminder bhejo
          await sendManpowerRequestReminder(request, recipientEmails);
          remindersSent++;
          
          // 2. Phir managerId ko confirmation email bhejo
          if (request.managerId && request.managerId.email) {
            await sendManagerConfirmationEmail(request, request.managerId, recipientEmails);
            confirmationsSent++;
          }
          
          // 3. Update rememberCount
          await managerCandidateRequests.findByIdAndUpdate(request._id, {
            $inc: { rememberCount: 1 },
            updatedAt: currentDate.toDate()
          });
          
          console.log(`Reminder sent for request ${request._id} (${daysDiff} days old, ${request.urgency} urgency)`);
        }
      }
    }
    
    console.log(`Cron job completed. ${remindersSent} reminders & ${confirmationsSent} confirmations sent at ${currentTime.format('DD/MM/YYYY HH:mm:ss')} IST`);
    
  } catch (error) {
    console.error('Error in manpower request reminder cron job:', error);
  }
};


















module.exports = {dailyCheck1RXItem,checkAndSendReminderEmails,
  buildSearchQuery,sendLeaveNotification,dailyCheckCO,
  createNotification,countSundays,expireOldHolidays,
  sendBulkPushNotifications,
  sendPushNotification,sendRegulizationNotification,
  buildSortCriteria,
};
