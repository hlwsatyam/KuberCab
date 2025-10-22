const express = require("express");
const Attendance = require("../models/Attendance");
const Regularization = require("../models/Regularization");
const router = express.Router();
const moment = require("moment-timezone");

const createDynamicModel = require("../models/dynamicModel");
const User = require("../models/User");
const { default: mongoose } = require("mongoose");
const { createNotification, sendPushNotification } = require("../helper/l1");
const Subscription = require("../models/Subscription");
const { sendLeaveActionMail } = require("../services/RejectionMail");
const Department = require("../models/Department");
const store = createDynamicModel("storelist", {});



 
router.get('/admin/attendance', async (req, res) => {
  try {
    const { page = 1, limit = 10, user: userId, status, startDate, endDate, search, faceDetect, canSeeAllAttandance } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit)); // Limit max records per page
    const skip = (pageNum - 1) * limitNum;

    // ✅ Build filter object efficiently
    const filter = { status: { $in: ['present', 'absent'] } };
    
    // Status filter
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    // Date range filter
    if (startDate && endDate) {
      const start = moment.tz(startDate, "Asia/Kolkata").startOf("day").toDate();
      const end = moment.tz(endDate, "Asia/Kolkata").endOf("day").toDate();
      filter.date = { $gte: start, $lte: end };
    }

    // ✅ User role filtering - Optimized
    if (!canSeeAllAttandance && userId) {
      const userFilter = await getUserAttendanceFilter(userId);
      if (userFilter.length === 0) {
        return res.json({ 
          data: [], 
          pagination: { 
            current: pageNum, 
            pageSize: limitNum, 
            total: 0, 
            totalPages: 0 
          } 
        });
      }
      filter.userId = { $in: userFilter };
    }

    // ✅ Face detection filter
    if (faceDetect === "true") {
      filter.$and = [{ checkInFD: true }, { checkOutFD: true }];
    } else if (faceDetect === "false") {
      filter.$or = [{ checkInFD: { $ne: true } }, { checkOutFD: { $ne: true } }];
    }

    // ✅ Search filter - Apply only if needed
    let searchPipeline = [];
    if (search) {
      searchPipeline = [
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user",
            pipeline: [{ $project: { firstName: 1, lastName: 1, contactNumber: 1 } }]
          }
        },
        { $unwind: "$user" },
        { 
          $addFields: { 
            fullName: { $concat: ["$user.firstName", " ", "$user.lastName"] } 
          } 
        },
        { 
          $match: { 
            $or: [
              { "fullName": { $regex: search, $options: "i" } },
              { "remarks": { $regex: search, $options: "i" } }
            ]
          } 
        }
      ];
    }

    // ✅ Optimized aggregation pipeline
    const pipeline = [
      { $match: filter },
      ...searchPipeline,
      {
        $facet: {
          metadata: [
            { $count: "totalCount" },
            { $addFields: { page: pageNum } }
          ],
          data: [
            ...(search ? [] : [ // Only include lookup if not already in search pipeline
            




{
  $lookup: {
    from: "users",
    localField: "userId",
    foreignField: "_id",
    as: "user",
    pipeline: [
       
      {
        $project: {
          firstName: 1,
          lastName: 1,
          contactNumber: 1,
          email:1,
         
        }
      }
    ]
  }
}
,




              
              { $unwind: "$user" }
            ]),
            { $sort: { date: -1, _id: -1 } }, 
            { $skip: skip },
            { $limit: limitNum }
          ]
        }
      },
      {
        $project: {
          data: 1,
          totalCount: { $arrayElemAt: ["$metadata.totalCount", 0] }
        }
      }
    ];

    const result = await Attendance.aggregate(pipeline).exec();
    const attendances = result[0]?.data || [];
    const totalCount = result[0]?.totalCount || 0;

    res.json({
      data: attendances,
      pagination: {
        current: pageNum,
        pageSize: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });

  } catch (err) {
    console.error('Attendance fetch error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ✅ Helper function for user filtering
async function getUserAttendanceFilter(userId) {
  const managedDepartments = await Department.find({ head: userId }).select("_id").lean();
  
  if (managedDepartments.length > 0) {
    const onlyClusterManagers = await store.distinct("clustermanager", { 
      clustermanager: { $exists: true, $ne: null }, 
      regionalmanager: { $exists: false } 
    });
    const regionalManagers = await store.distinct("regionalmanager", { 
      regionalmanager: { $exists: true, $ne: null } 
    });
    return [...regionalManagers, ...onlyClusterManagers];
  }

  const storeDetail = await store.findOne({ 
    $or: [{ regionalmanager: userId }, { clustermanager: userId }] 
  }).select("regionalmanager clustermanager StoreId").lean();

  if (storeDetail?.regionalmanager?.toString() === userId) {
    const clusterManagers = await store.distinct("clustermanager", { regionalmanager: userId });
    const storesWithoutCM = await store.find({ 
      regionalmanager: userId, 
      clustermanager: { $exists: false } 
    }).select("StoreId").lean();
    const attendanceUsers = await User.distinct("_id", { 
      Store: { $in: storesWithoutCM.map(s => s.StoreId) } 
    });
    return [...clusterManagers, ...attendanceUsers];
  }

  if (storeDetail?.clustermanager?.toString() === userId) {
    const storesWithCM = await store.find({ clustermanager: userId }).select("StoreId").lean();
    return await User.distinct("_id", { 
      Store: { $in: storesWithCM.map(s => s.StoreId) } 
    });
  }

  return [];
}

async function getUserLeaveFilter(userId, canSeeAll) {
  if (canSeeAll) return null; // Means unrestricted

  const managedDepartments = await Department.find({ head: userId }).select("_id").lean();
  
  if (managedDepartments.length > 0) {
    const onlyClusterManagers = await store.distinct("clustermanager", {
      clustermanager: { $exists: true, $ne: null },
      regionalmanager: { $exists: false }
    });
    const regionalManagers = await store.distinct("regionalmanager", {
      regionalmanager: { $exists: true, $ne: null }
    });
    return [...regionalManagers, ...onlyClusterManagers];
  }

  const storeDetail = await store.findOne({
    $or: [{ regionalmanager: userId }, { clustermanager: userId }]
  }).select("regionalmanager clustermanager StoreId").lean();

  if (storeDetail?.regionalmanager?.toString() === userId) {
    const clusterManagers = await store.distinct("clustermanager", { regionalmanager: userId });
    const storesWithoutCM = await store.find({
      regionalmanager: userId,
      clustermanager: { $exists: false }
    }).select("StoreId").lean();
    const attendanceUsers = await User.distinct("_id", {
      Store: { $in: storesWithoutCM.map(s => s.StoreId) }
    });
    return [...clusterManagers, ...attendanceUsers];
  }

  if (storeDetail?.clustermanager?.toString() === userId) {
    const storesWithCM = await store.find({ clustermanager: userId }).select("StoreId").lean();
    return await User.distinct("_id", {
      Store: { $in: storesWithCM.map(s => s.StoreId) }
    });
  }

  return [];
}

 


 



router.get('/admin/leave-requests', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      user: userId,
      canSeeAllAttandance,
      leaveType,
      startDate,
      endDate,
      search
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    // ✅ Base query
    const query = { status: { $in: ['pending', 'approved', 'rejected'] } };

    if (status && status !== "all") query.status = status;
    if (leaveType) query.leaveType = leaveType;

    // ✅ Date range filter
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      query.date = { $gte: start, $lte: end };
    }

    // ✅ Role-based filter
    if (userId && !canSeeAllAttandance) {
      const userFilter = await getUserLeaveFilter(userId, canSeeAllAttandance);
      if (!userFilter || userFilter.length === 0) {
        return res.json({
          data: [],
          pagination: { current: pageNum, pageSize: limitNum, total: 0, totalPages: 0 }
        });
      }
      query.userId = { $in: userFilter };
    }

    // ✅ Search filter
    if (search) {
      const ids = query.userId?.$in || [];
      const userSearch = await User.find({
        ...(ids.length > 0 ? { _id: { $in: ids } } : {}),
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          {
            $expr: {
              $regexMatch: {
                input: { $concat: ["$firstName", " ", "$lastName"] },
                regex: search,
                options: "i"
              }
            }
          }
        ]
      }).select("_id");

      query.userId = { $in: userSearch.map(u => u._id) };
    }

    // ✅ Get paginated data
    const totalCount = await Attendance.countDocuments(query);
    const leaves = await Attendance.find(query)
      .populate({
        path: "userId",
        populate: [{ path: "EmployeeId" }, { path: "Profile" }]
      })
      .populate("approvedBy", "firstName lastName")
      .sort({ createdAt: -1 })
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
    console.error("Leave fetch error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});







 
router.get('/admin/leave-requests/stats', async (req, res) => {
  try {
    const { status, canSeeAllAttandance, leaveType, user: userId, startDate, endDate } = req.query;

    const query = { status: { $in: ['pending', 'approved', 'rejected'] } };

    if (status && status !== "all") query.status = status;
    if (leaveType) query.leaveType = leaveType;

    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    // ✅ Role-based filter
    if (userId && !canSeeAllAttandance) {
      const userFilter = await getUserLeaveFilter(userId, canSeeAllAttandance);
    
      if (!userFilter || userFilter.length === 0) {
        return res.json({ total: 0, pending: 0, approved: 0, rejected: 0 });
      }
      query.userId = { $in: userFilter };
    }

    // ✅ Stats in one go
    const stats = await Attendance.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);
  if (!stats || stats.length === 0) {
        return res.json({ total: 0, pending: 0, approved: 0, rejected: 0 });
      } 
    const pending =   stats.find(s => s._id === "pending")?.count || 0;
    const approved = stats.find(s => s._id === "approved")?.count || 0;
    const rejected = stats.find(s => s._id === "rejected")?.count || 0;
    const total = pending + approved + rejected;

    res.json({ total, pending, approved, rejected });
  } catch (err) {
    console.error("Leave stats error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});















router.patch('/admin/leave-requests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, approvedBy, rejectionReason } = req.body;
  


     const existingLeave = await Attendance.findById(id).populate('userId');
    if (!existingLeave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    // Prevent self-approval
    if (existingLeave.userId?._id?.toString() === approvedBy?.toString()) {
      return res.status(403).json({ message: 'Action Denied! You cannot approve/reject your own leave.' });
    }


    const leave = await Attendance.findByIdAndUpdate(
      id,
      {
        status,
        approvedBy,
        rejectionReason,
        isApproved: status === 'approved'
      },
      { new: true }
    ).populate('userId', 'firstName lastName email')
      .populate('approvedBy', 'firstName lastName email');

    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }



    await createNotification({
      receiver: leave?.userId?._id,
      sender: leave?.approvedBy?._id,
      title:
        status === 'approved'
          ? 'Leave Request Approved'
          : 'Leave Request Rejected',
      message:
        status === 'approved'
          ? `Your leave request has been approved by ${leave?.approvedBy?.firstName} ${leave?.approvedBy?.lastName}.`
          : `Your leave request has been rejected by ${leave?.approvedBy?.firstName} ${leave?.approvedBy?.lastName}. Reason: ${rejectionReason || 'Not specified'}.`,
      type: 'info',
      link: `attendance/daily`,
    });

    // ----------------------------
    // 2. Push notification (if subscribed)
    // ----------------------------
    const subscribe = await Subscription.findOne({
      userId: leave?.userId?._id,
    });

    if (subscribe) {
      await sendPushNotification(
        JSON.stringify({
          title:
            status === 'approved'
              ? 'Leave Request Approved'
              : 'Leave Request Rejected',
          body:
            status === 'approved'
              ? `Your leave request has been approved.`
              : `Your leave request has been rejected. Reason: ${rejectionReason || 'Not specified'}.`,
          url: `attendance/daily`,
        }),
        subscribe
      );
    }

    // ----------------------------
    // 3. Email notification
    // ----------------------------
    await sendLeaveActionMail({
      name: `${leave?.userId?.firstName} ${leave?.userId?.lastName}`,
      email: leave?.userId?.email,
      status,
      rejectionReason,
      approver: `${leave?.approvedBy?.firstName} ${leave?.approvedBy?.lastName}`,
    });




















    res.json(leave);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});






















 






















 
router.get('/admin/regularization-requests', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      user: userId,
      status,
      startDate,
      endDate,
      search,
      canSeeAllAttandance
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    // ✅ Build filter object
    const filter = {};

    // Status filter
    if (status && status !== 'all') {
      filter.status = status;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.date = {};
      
      if (startDate) {
        const start = moment.tz(startDate, "Asia/Kolkata").startOf("day").toDate();
        filter.date.$gte = start;
      }
      
      if (endDate) {
        const end = moment.tz(endDate, "Asia/Kolkata").endOf("day").toDate();
        filter.date.$lte = end;
      }
    }

    // ✅ User role filtering - Optimized
    if (!canSeeAllAttandance && userId) {
      const userFilter = await getUserRegularizationFilter(userId);
      if (userFilter.length === 0) {
        return res.json({
          data: [],
          pagination: {
            current: pageNum,
            pageSize: limitNum,
            total: 0,
            totalPages: 0
          }
        });
      }
      filter.userId = { $in: userFilter };
    }

    // ✅ Search filter
    let searchPipeline = [];
    if (search) {
      searchPipeline = [
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user",
            pipeline: [
              {
                $project: {
                  firstName: 1,
                  lastName: 1,
                  email: 1,
                  Profile: 1
                }
              },
              {
                $lookup: {
                  from: "profiles",
                  localField: "Profile",
                  foreignField: "_id", 
                  as: "profileData",
                  pipeline: [
                    {
                      $project: {
                        photo: 1  // YEH FIELD photo HAI profilePicture NAHI
                      }
                    }
                  ]
                }
              },
              {
                $unwind: {
                  path: "$profileData",
                  preserveNullAndEmptyArrays: true
                }
              }
            ]
          }
        },
        { $unwind: "$user" },
        {
          $addFields: {
            fullName: { $concat: ["$user.firstName", " ", "$user.lastName"] }
          }
        },
        {
          $match: {
            $or: [
              { "fullName": { $regex: search, $options: "i" } },
              { "user.email": { $regex: search, $options: "i" } },
              { "remarks": { $regex: search, $options: "i" } }
            ]
          }
        }
      ];
    }

    // ✅ Optimized aggregation pipeline
    const pipeline = [
      { $match: filter },
      ...searchPipeline,
      {
        $facet: {
          metadata: [
            { $count: "totalCount" }
          ],
          data: [
            ...(search ? [] : [ // Only include lookup if not already in search pipeline
              {
                $lookup: {
                  from: "users",
                  localField: "userId",
                  foreignField: "_id",
                  as: "user",
                  pipeline: [
                    {
                      $project: {
                        firstName: 1,
                        lastName: 1,
                        email: 1,
                        Profile: 1
                      }
                    },
                    {
                      $lookup: {
                        from: "profiles",
                        localField: "Profile",
                        foreignField: "_id",
                        as: "profileData",
                        pipeline: [
                          {
                            $project: {
                              photo: 1  // YEH FIELD photo HAI
                            }
                          }
                        ]
                      }
                    },
                    {
                      $unwind: {
                        path: "$profileData",
                        preserveNullAndEmptyArrays: true
                      }
                    }
                  ]
                }
              },
              { $unwind: "$user" }
            ]),
            {
              $lookup: {
                from: "users",
                localField: "approvedBy",
                foreignField: "_id",
                as: "approvedBy",
                pipeline: [
                  {
                    $project: {
                      firstName: 1,
                      lastName: 1,
                      email: 1
                    }
                  }
                ]
              }
            },
            { $unwind: { path: "$approvedBy", preserveNullAndEmptyArrays: true } },
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: skip },
            { $limit: limitNum }
          ]
        }
      },
      {
        $project: {
          data: 1,
          totalCount: { $arrayElemAt: ["$metadata.totalCount", 0] }
        }
      }
    ];

    const result = await Regularization.aggregate(pipeline).exec();
    const regularizations = result[0]?.data || [];
    const totalCount = result[0]?.totalCount || 0;

    res.json({
      data: regularizations,
      pagination: {
        current: pageNum,
        pageSize: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });

  } catch (err) {
    console.error('Regularization fetch error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});





 

router.get('/admin/regularization-stats', async (req, res) => {
  try {
    const {
      user: userId,
      timeframe = 'month',
      limit = 5,
      canSeeAllAttandance,
      startDate,
      endDate
    } = req.query;

    // Build base filter
    const filter = {};
    console.log(canSeeAllAttandance, "fgg"   )
    console.log(userId, "dddd"   )
    // User role filtering
    if (!canSeeAllAttandance && userId) {
      const userFilter = await getUserRegularizationFilter(userId);
       console.log("userFilter")
      if (userFilter.length === 0) {
        return res.json({
          totalRequests: 0,
          statusCounts: { pending: 0, approved: 0, rejected: 0 },
          approvalRate: 0,
          recentRequests: [],
          monthlyTrend: [],
          statusTrend: [],
          topUsers: []
        });
      }
      filter.userId = { $in: userFilter };
    }

    // Custom date range
    if (startDate && endDate) {
      filter.date = {
        $gte: moment.tz(startDate, "Asia/Kolkata").startOf("day").toDate(),
        $lte: moment.tz(endDate, "Asia/Kolkata").endOf("day").toDate()
      };
    } else {
      // Timeframe filter
      let dateFilter = {};
      const now = new Date();
      
      switch (timeframe) {
        case 'week':
          dateFilter = { 
            date: { $gte: new Date(now.setDate(now.getDate() - 7)) } 
          };
          break;
        case 'month':
          dateFilter = { 
            date: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } 
          };
          break;
        case 'quarter':
          dateFilter = { 
            date: { $gte: new Date(now.setMonth(now.getMonth() - 3)) } 
          };
          break;
        default:
          // All time - no date filter
      }

      if (Object.keys(dateFilter).length > 0) {
        filter.date = dateFilter.date;
      }
    }

    // Get total counts
    const totalRequests = await Regularization.countDocuments(filter);

    // Get status counts
    const statusCounts = await Regularization.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Format status counts
    const formattedStatusCounts = {
      pending: 0,
      approved: 0,
      rejected: 0
    };

    statusCounts.forEach(item => {
      formattedStatusCounts[item._id] = item.count;
    });

    // Calculate approval rate
    const approvalRate = totalRequests > 0 
      ? Math.round((formattedStatusCounts.approved / totalRequests) * 100)
      : 0;

    // Get recent requests
    const recentRequests = await Regularization.aggregate([
      { $match: filter },
      { $sort: { createdAt: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
          pipeline: [
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                Profile: 1
              }
            },
            {
              $lookup: {
                from: 'profiles',
                localField: 'Profile',
                foreignField: '_id',
                as: 'profileData',
                pipeline: [{ $project: { photo: 1 } }]
              }
            },
            { $unwind: { path: '$profileData', preserveNullAndEmptyArrays: true } }
          ]
        }
      },
      { $unwind: '$user' }
    ]);

    // Get monthly trend (last 6 months)
    const monthlyTrend = await Regularization.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);

    // Format monthly trend
    const formattedMonthlyTrend = monthlyTrend.map(item => ({
      month: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}-01`,
      count: item.count
    })).reverse();

    // Get status trend for last 2 months
    const statusTrend = await Regularization.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            status: '$status'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 } // Last 2 months * 3 statuses
    ]);

    // Format status trend
    const formattedStatusTrend = [];
    statusTrend.forEach(item => {
      const monthKey = `${item._id.year}-${item._id.month.toString().padStart(2, '0')}-01`;
      let existingMonth = formattedStatusTrend.find(m => m.month === monthKey);
      
      if (!existingMonth) {
        existingMonth = { month: monthKey, approved: 0, pending: 0, rejected: 0 };
        formattedStatusTrend.push(existingMonth);
      }
      
      existingMonth[item._id.status] = item.count;
    });

    // Get top users with most requests
    const topUsers = await Regularization.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$userId',
          requestCount: { $sum: 1 }
        }
      },
      { $sort: { requestCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
          pipeline: [
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                Profile: 1
              }
            },
            {
              $lookup: {
                from: 'profiles',
                localField: 'Profile',
                foreignField: '_id',
                as: 'profileData',
                pipeline: [{ $project: { photo: 1 } }]
              }
            },
            { $unwind: { path: '$profileData', preserveNullAndEmptyArrays: true } }
          ]
        }
      },
      { $unwind: '$user' }
    ]);

    res.json({
      totalRequests,
      statusCounts: formattedStatusCounts,
      approvalRate,
      recentRequests,
      monthlyTrend: formattedMonthlyTrend,
      statusTrend: formattedStatusTrend,
      topUsers
    });

  } catch (err) {
    console.error('Regularization stats error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


























// ✅ Helper function for user filtering (same as attendance)
async function getUserRegularizationFilter(userId) {
  const managedDepartments = await Department.find({ head: userId }).select("_id").lean();
  
  if (managedDepartments.length > 0) {
    const onlyClusterManagers = await store.distinct("clustermanager", { 
      clustermanager: { $exists: true, $ne: null }, 
      regionalmanager: { $exists: false } 
    });
    const regionalManagers = await store.distinct("regionalmanager", { 
      regionalmanager: { $exists: true, $ne: null } 
    });
    return [...regionalManagers, ...onlyClusterManagers];
  }

  const storeDetail = await store.findOne({ 
    $or: [{ regionalmanager: userId }, { clustermanager: userId }] 
  }).select("regionalmanager clustermanager StoreId").lean();

  if (storeDetail?.regionalmanager?.toString() === userId) {
    const clusterManagers = await store.distinct("clustermanager", { regionalmanager: userId });
    const storesWithoutCM = await store.find({ 
      regionalmanager: userId, 
      clustermanager: { $exists: false } 
    }).select("StoreId").lean();
    const attendanceUsers = await User.distinct("_id", { 
      Store: { $in: storesWithoutCM.map(s => s.StoreId) } 
    });
    return [...clusterManagers, ...attendanceUsers];
  }

  if (storeDetail?.clustermanager?.toString() === userId) {
    const storesWithCM = await store.find({ clustermanager: userId }).select("StoreId").lean();
    return await User.distinct("_id", { 
      Store: { $in: storesWithCM.map(s => s.StoreId) } 
    });
  }

  return [];
}


 

 













router.patch('/admin/regularization-requests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, approvedBy, rejectionReason } = req.body;

    // 1️⃣ Regularization update


    


     const existingLeave = await Regularization.findById(id).populate('userId');
    if (!existingLeave) {
      return res.status(404).json({ message: 'Regularization request not found' });
    }

    // Prevent self-approval
    if (existingLeave.userId?._id?.toString() === approvedBy?.toString()) {
      return res.status(403).json({ message: 'Action Denied! You cannot approve/reject your own Regularization.' });
    }


 


    const regularization = await Regularization.findByIdAndUpdate(
      id,
      { status, approvedBy, rejectionReason },
      { new: true }
    ).populate('userId')


    if (!regularization) {
      return res.status(404).json({ message: 'Regularization request not found' });
    }

    // 2️⃣ If approved → update attendance
    if (status === 'approved') {
      // const attendance = await Attendance.findOne({
      //   userId: regularization.userId._id,
      //   date: { 
      //     $gte: new Date(regularization.date.setHours(0,0,0,0)), 
      //     $lte: new Date(regularization.date.setHours(23,59,59,999)) 
      //   }
      // });






      const startOfDayIST = moment
        .tz(regularization.date, "Asia/Kolkata")
        .startOf("day")
        .toDate();

      const endOfDayIST = moment
        .tz(regularization.date, "Asia/Kolkata")
        .endOf("day")
        .toDate();

      const attendance = await Attendance.findOne({
        userId: regularization.userId._id,
        date: {
          $gte: startOfDayIST,
          $lte: endOfDayIST,
        },
      });










      if (attendance) {

        if (attendance.status === 'present') {
          attendance.checkOutTime = regularization.checkOutTime || new Date();
          attendance.checkInTime = regularization.checkInTime || new Date();
          attendance.checkOutLocation = attendance.checkInLocation
          attendance.checkOutStore = attendance.checkInStore
          attendance.checkOutImage = attendance.checkInImage
          attendance.checkOutFD = attendance.checkInFD
          attendance.isApproved = true,
            attendance.hoursWorked = regularization.checkInTime && regularization.checkOutTime
              ? Math.round((regularization.checkOutTime - regularization.checkInTime) / (1000 * 60 * 60))
              : 0;

          await attendance.save();
        }


        else if (
          attendance?.leaveType ||
          ["pending", "approved", "rejected"].includes(attendance?.status)
        ) {
          return res.status(500).json({
            message: `Approved but can't update attendance status because employee is on leave`,
          });
        }



        else {
          await Attendance.create({
            userId: regularization.userId._id,
            date: regularization.date,
            status: 'present',
            checkInTime: regularization.checkInTime,
            checkOutTime: regularization.checkOutTime,
            hoursWorked: regularization.checkInTime && regularization.checkOutTime
              ? Math.round((regularization.checkOutTime - regularization.checkInTime) / (1000 * 60 * 60))
              : 0,
            isApproved: true
          });
        }
      } else {

        await Attendance.create({
          userId: regularization.userId._id,
          date: regularization.date,
          status: 'present',
          checkInTime: regularization.checkInTime,
          checkOutTime: regularization.checkOutTime,
          hoursWorked: regularization.checkInTime && regularization.checkOutTime
            ? Math.round((regularization.checkOutTime - regularization.checkInTime) / (1000 * 60 * 60))
            : 0,
          isApproved: true
        });
      }
    }



    res.json(regularization);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});













// Get dashboard data
router.get('/admin/attendance-dashboard', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Build date query
    const dateQuery = {};
    if (startDate && endDate) {
      dateQuery.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Today's date for today's statistics
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get today's attendance
    const todayAttendance = await Attendance.find({
      date: { $gte: today, $lt: tomorrow }
    }).populate('userId', 'name');

    // Get all employees
    const totalEmployees = await User.countDocuments({ isActive: true });

    // Calculate today's stats
    const presentToday = todayAttendance.filter(a => a.status === 'present').length;
    const onLeaveToday = todayAttendance.filter(a =>
      ['approved', 'pending'].includes(a.status) && a.leaveType
    ).length;
    const absentToday = totalEmployees - (presentToday + onLeaveToday);

    // Get overall attendance stats
    const allAttendance = await Attendance.find(dateQuery);
    const presentCount = allAttendance.filter(a => a.status === 'present').length;
    const leaveCount = allAttendance.filter(a =>
      ['approved', 'pending'].includes(a.status) && a.leaveType
    ).length;
    const absentCount = allAttendance.filter(a => a.status === 'absent').length;
    const totalRecords = presentCount + leaveCount + absentCount;

    // Calculate percentages
    const presentPercentage = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;
    const leavePercentage = totalRecords > 0 ? Math.round((leaveCount / totalRecords) * 100) : 0;
    const absentPercentage = totalRecords > 0 ? Math.round((absentCount / totalRecords) * 100) : 0;

    // Get pending requests counts
    const pendingLeaveRequests = await Attendance.countDocuments({
      status: 'pending',
      leaveType: { $exists: true }
    });

    const pendingRegularizationRequests = await Regularization.countDocuments({
      status: 'pending'
    });

    const pendingAttendanceRecords = await Attendance.countDocuments({
      status: 'pending',
      leaveType: { $exists: false }
    });

    res.json({
      summary: {
        totalEmployees,
        presentToday,
        onLeaveToday,
        absentToday,
        presentCount,
        leaveCount,
        absentCount,
        presentPercentage,
        leavePercentage,
        absentPercentage,
        pendingLeaveRequests,
        pendingRegularizationRequests,
        pendingAttendanceRecords
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router