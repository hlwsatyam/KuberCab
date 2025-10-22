const express = require("express");
const router = express.Router();
const EmployeeRequest = require("../models/ManagerCandidateRequest");
const EmailNotification = require("../models/setting/emailNotification");
const User = require("../models/User");
const Organization = require("../models/Organization");
const Department = require("../models/Department");
const sendEmail = require("../services/sendInterviewScheduledEmail");
const { EmailConfig } = require("../helper/emailConfig");
const mongoose = require("mongoose");
const { createNotification, sendPushNotification } = require("../helper/l1");
const Subscription = require("../models/Subscription");
const {
 
  getStatusUpdateEmail,
  getAssignmentEmail,
} = require("../services/RejectionMail");







router.post("/employeeRequests", async (req, res) => {
  try {
   
    const manager = await User.findById(req.body.managerId);
    if (!manager)
      return res.status(404).json({ message: "You are Not in Zeelab." });

    
    const request = new EmployeeRequest({
      ...req.body,
    });

   
    const savedRequest = await request.save();

    const org = await Organization.findOne({
      isActive: true,
      user: savedRequest.managerId,
    }).populate("user");

    const department = await Department.findById(org?.department).populate(
      "head"
    );

    savedRequest.updatedBy = department?.head?._id;
    savedRequest.firstManager = department?.head?._id;
    savedRequest.history = [
      {
        handler: department?.head?._id,
        action: "created",
        notes: "Initial request creation",
        timestamp: new Date(),
      },
    ];
    await request.save();

    
    const notificationConfig = await EmailNotification.findOne({
      managerRequestRegardingNewHiring: true,
    });

    if (notificationConfig) {

      if (department && department.head) {
        const emailHTML = `
          <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden;">
            <div style="background: #1890ff; padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 10px 0 0; font-size: 24px;">New Hiring Request Notification</h1>
            </div>
            
            <div style="padding: 25px;">
              <h2 style="color: #2c3e50; margin-top: 0;">New Employee Request from ${
                org?.user?.firstName
              }</h2>
              
              <div style="margin: 20px 0;">
                <p style="margin: 0; font-weight: bold;">Department:</p>
                <p style="margin: 5px 0 15px;">${request.department}</p>
                
                <p style="margin: 0; font-weight: bold;">Position:</p>
                <p style="margin: 5px 0 15px;">${request.position}</p>
                
                <p style="margin: 0; font-weight: bold;">Urgency:</p>
                <p style="margin: 5px 0 15px; text-transform: capitalize;">${
                  request.urgency
                }</p>
              </div>
              
              <div style="background: #f8f9fa; padding: 15px; border-radius: 4px; margin: 20px 0;">
                <p style="margin: 0; font-weight: bold;">Job Description:</p>
                <p style="margin: 10px 0 0;">${request.jobDescription}</p>
              </div>
              
             
            </div>
            
            <div style="background: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #95a5a6;">
              <p style="margin: 0;">© ${new Date().getFullYear()} ${"Zee Lab"}. All rights reserved.</p>
              <p style="margin: 5px 0 0;">This is an automated notification email.</p>
            </div>
          </div>
          `;

        // Send email to department head
        await sendEmail({
          from: `${EmailConfig.mailUsername} <${EmailConfig.mailFromAddress}>`,
          to: department?.head?.email,
          subject: `🚀 New Hiring Request: ${request.position} in ${request.department}`,
          html: emailHTML,
        });
      }
    }

    await createNotification({
      receiver: department.head._id,
      sender: savedRequest.managerId, // assuming the current user is available in req.user
      title: `${manager.firstName} Requested for Man Power.`,
      message: `go to Review and give a feedback.`,
      type: "alert",
      link: `support/manager-request`,
    });

    const subscribe = await Subscription.findOne({
      userId: department.head._id,
    });
    if (subscribe) {
      await sendPushNotification(
        JSON.stringify({
          title: `${manager.firstName} Requested for Man Power.`,
          body: `go to Review and give a feedback.`,
          url: `support/manager-request`,
        }),

        subscribe
      );
    }

    res.status(201).json(savedRequest);
  } catch (error) {
    console.error("Error creating employee request:", error);
    res.status(400).json({
      message: error.message,
      details: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
});













router.get('/manager-old-requests', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', firstManager } = req.query;

    const query = {
      firstManager,
    };

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { position: searchRegex },
        { department: searchRegex },
        { store: searchRegex },
        { status: searchRegex },
      ];
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: [
        { path: 'firstManager', select: 'firstName lastName email' },
        { path: 'managerId', select: 'firstName lastName  email' },
        { path: 'updatedBy', select: 'name email' },
        { path: 'history.handler', select: 'firstName email' },
      ],
    };

    const result = await EmployeeRequest.paginate(query, options);

   


    res.json({
      data: result.docs,
      total: result.totalDocs,
      page: result.page,
      totalPages: result.totalPages,
    });
  } catch (error) {
    console.error('Error fetching manager requests:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});








// Add this new route to your backend
router.get("/employeeRequests/filtered", async (req, res) => {
  try {
    const {
      managerId,
      page = 1,
      limit = 10,
      status,
      startDate,
      endDate,
      month,
      year,
    } = req.query;

    const query = { managerId };

    // Status filter
    if (status) {
      query.status = status;
    }

    // Date range filter
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Month/year filter
    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      query.createdAt = { $gte: start, $lte: end };
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: "managerId",
    };

    const result = await EmployeeRequest.paginate(query, options);

    // Add counts for different statuses
    const counts = await EmployeeRequest.aggregate([
      { $match: { managerId: new mongoose.Types.ObjectId(managerId) } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    res.json({
      requests: result.docs,
      total: result.totalDocs,
      pages: result.totalPages,
      currentPage: result.page,
      counts: counts.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});



router.get("/employeeRequests/manager/:id", async (req, res) => {
  try {
    const requests = await EmployeeRequest.find({
      managerId: req.params.id,
    })
      .sort({ createdAt: -1 })
      .populate("managerId");

    res.json(requests);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

router.delete("/employeeRequests/:id", async (req, res) => {
  try {
    const request = await EmployeeRequest.findByIdAndDelete(req.params.id);

    res.status(201).json({ message: "Deleted Successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});







































 









 




router.put("/employeeRequestsRemind/:id", async (req, res) => {
  try {
    // ✅ Step 1: Find the request
    let request = await EmployeeRequest.findById(req.params.id).populate("managerId updatedBy firstManager");

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    // ✅ Step 2: Ensure rememberCount exists
    if (typeof request.rememberCount !== "number") {
      request.rememberCount = 0;
    }

    // ✅ Step 3: Increment rememberCount
    request.rememberCount += 1;
    await request.save();

    // ✅ Step 4: Notification config
    const notificationConfig = await EmailNotification.findOne({
      managerRequestRegardingNewHiring: true,
    });

    const managerName = request.managerId?.firstName || "Your Manager";

    // ✅ Step 5: Professional warning-style email template generator
    const generateEmailHTML = (receiverName) => `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f9f9f9; padding: 30px;">
        <div style="max-width: 650px; margin: auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 6px rgba(0,0,0,0.1);">
          <div style="background-color: #ff4d4f; color: white; padding: 20px; text-align: center;">
            <h2 style="margin: 0; font-size: 22px;">⚠️ Reminder: Pending Hiring Request</h2>
          </div>

          <div style="padding: 25px;">
            <p style="font-size: 16px; color: #333;">
              <strong>Dear ${receiverName || "Sir"},</strong>
            </p>

            <p style="font-size: 15px; color: #444; line-height: 1.6;">
              This is a <strong style="color:#d4380d;">reminder (#${request.rememberCount})</strong> regarding the following pending hiring request submitted by <strong>${managerName}</strong>.
              Immediate attention is required to review and take action on this request to avoid further delays in manpower allocation.
            </p>

            <div style="background: #fff5f5; border-left: 4px solid #ff4d4f; padding: 15px; margin: 20px 0;">
              <p><strong>Department:</strong> ${request.department || "N/A"}</p>
              <p><strong>Position:</strong> ${request.position || "N/A"}</p>
              <p><strong>Urgency:</strong> ${request.urgency || "medium"}</p>
              <p><strong>Job Description:</strong> ${request.jobDescription || "Not specified"}</p>
            </div>

            <p style="font-size: 15px; color: #444;">
              Please log in to the system to review the request and provide feedback or approval at the earliest.
            </p>

            <div style="text-align: center; margin-top: 25px;">
              <a href="https://zeelabgpt.com/support/manager-request" 
                 style="background: #1890ff; color: white; text-decoration: none; padding: 12px 20px; border-radius: 5px; display: inline-block;">
                Review Request
              </a>
            </div>
          </div>

          <div style="background: #f8f8f8; padding: 15px; text-align: center; font-size: 12px; color: #888;">
            <p>© ${new Date().getFullYear()} Zee Lab — Automated Reminder Notification</p>
            <p style="margin-top: 5px;">Please do not reply to this email.</p>
          </div>
        </div>
      </div>
    `;

    // ✅ Step 6: Send emails
    if (notificationConfig) {
      const recipients = [];

      // firstManager email
      if (request.firstManager?.email) {
        recipients.push({
          email: request.firstManager.email,
          name: request.firstManager.firstName || "Sir",
        });
      }

      // updatedBy email (only if different person)
      if (
        request.updatedBy &&
        request.updatedBy._id?.toString() !== request.firstManager?._id?.toString() &&
        request.updatedBy?.email
      ) {
        recipients.push({
          email: request.updatedBy.email,
          name: request.updatedBy.firstName || "Sir",
        });
      }

      // send email to each recipient
      for (const rec of recipients) {
        await sendEmail({
          from: `${EmailConfig.mailUsername} <${EmailConfig.mailFromAddress}>`,
          to: rec.email,
          subject: `⚠️ Reminder #${request.rememberCount}: Action Required for Pending Hiring Request`,
          html: generateEmailHTML(rec.name),
        });
      }
    }

    // ✅ Step 7: Create in-app notification for both
    const receivers = [request.firstManager?._id];
    if (
      request.updatedBy &&
      request.updatedBy._id?.toString() !== request.firstManager?._id?.toString()
    ) {
      receivers.push(request.updatedBy._id);
    }

    for (const receiverId of receivers) {
      if (receiverId) {
        await createNotification({
          receiver: receiverId,
          sender: request.managerId?._id,
          title: `Reminder for Pending Hiring Request`,
          message: `${request.position} request has been reminded (count: ${request.rememberCount}).`,
          type: "alert",
          link: `support/manager-request`,
        });

        // ✅ Push Notification (if subscribed)
        const subscribe = await Subscription.findOne({ userId: receiverId });
        if (subscribe) {
          await sendPushNotification(
            JSON.stringify({
              title: `⚠️ Reminder: Pending Hiring Request`,
              body: `${request.position} request reminder #${request.rememberCount}.`,
              url: `support/manager-request`,
            }),
            subscribe
          );
        }
      }
    }

    // ✅ Step 8: Response
    res.status(200).json({
      success: true,
      message: "Reminder sent to appropriate recipients and rememberCount updated successfully.",
      rememberCount: request.rememberCount,
    });
  } catch (error) {
    console.error("Error in employeeRequestsRemind:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

































































// Get all requests (Admin)
router.get("/admin", async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Only admins can view all requests" });
    }

    const requests = await EmployeeRequest.find().populate(
      "managerId",
      "name email"
    );
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});










// router.get("/employeeRequests/FromManager/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { page = 1, search,  limit = 10, status, startDate, endDate } = req.query;

//     const query = { updatedBy: id };
 
//     // Status filter
//     if (status) {
//       query.status = status;
//     }

//     // Date range filter
//     if (startDate && endDate) {
//       query.createdAt = {
//         $gte: new Date(startDate),
//         $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
//       };
//     }

//     // Get paginated results
//     const options = {
//       page: parseInt(page),
//       limit: parseInt(limit),
//       sort: { createdAt: -1 },
//        populate: [
//     { path: "managerId" },
//     { path: "history.handler" }
//   ]
//     };

// const aggregationPipeline = [
//   { $match: matchStage },
//   {
//     $lookup: {
//       from: "users",         
//       localField: "managerId",
//       foreignField: "_id",
//       as: "manager"
//     }
//   },
//   { $unwind: "$manager" },
// ];

// // Search by manager name if search exists
// if (search) {
//   aggregationPipeline.push({
//     $match: {
//       "manager.firstName": { $regex: search, $options: "i" }
//     }
//   });
// }


//     const requests = await EmployeeRequest.paginate(query, options);







 
 





































//     // Get stats
//     const stats = await EmployeeRequest.aggregate([
//       { $match: { updatedBy: new mongoose.Types.ObjectId(id) } },
//       {
//         $group: {
//           _id: null,
//           pending: {
//             $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
//           },
//           approved: {
//             $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] },
//           },
//           rejected: {
//             $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] },
//           },
//           fulfilled: {
//             $sum: { $cond: [{ $eq: ["$status", "fulfilled"] }, 1, 0] },
//           },
//           highUrgency: {
//             $sum: { $cond: [{ $eq: ["$urgency", "high"] }, 1, 0] },
//           },
//           mediumUrgency: {
//             $sum: { $cond: [{ $eq: ["$urgency", "medium"] }, 1, 0] },
//           },
//           lowUrgency: {
//             $sum: { $cond: [{ $eq: ["$urgency", "low"] }, 1, 0] },
//           },
//           total: { $sum: 1 },
//         },
//       },
//     ]);
 
//     res.json({
//       data: requests.docs,
//       total: requests.totalDocs,
//       page: requests.page,
//       pages: requests.totalPages,
//       stats: stats[0] || {
//         pending: 0,
//         approved: 0,
//         rejected: 0,
//         fulfilled: 0,
//         highUrgency: 0,
//         mediumUrgency: 0,
//         lowUrgency: 0,
//         total: 0,
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching requests:", error);
//     res.status(500).json({ message: error.message });
//   }
// });






 



router.get("/employeeRequests/FromManager/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, search, limit = 10, status, startDate, endDate } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitVal = parseInt(limit);

    // Build match stage
    const matchStage = { updatedBy: new mongoose.Types.ObjectId(id) };

    // Status filter
    if (status) {
      matchStage.status = status;
    }

    // Date range filter
    if (startDate && endDate) {
      matchStage.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

  // Aggregation pipeline with profile photo only
const pipeline = [
  { $match: matchStage },
  
  // Lookup for manager with profile photo
  {
    $lookup: {
      from: "users",
      localField: "managerId",
      foreignField: "_id",
      as: "manager"
    }
  },
  { $unwind: { path: "$manager", preserveNullAndEmptyArrays: true } },
  
  // Lookup for manager's profile photo
  {
    $lookup: {
      from: "profiles",
      localField: "manager.Profile",
      foreignField: "_id",
      as: "managerProfile"
    }
  },
  
  // Lookup for history handlers
  {
    $lookup: {
      from: "users", 
      localField: "history.handler",
      foreignField: "_id",
      as: "handlerDetails"
    }
  },
  
  // Lookup for handlers' profile photos
  {
    $lookup: {
      from: "profiles",
      localField: "handlerDetails.Profile",
      foreignField: "_id", 
      as: "handlerProfiles"
    }
  },
  
  // Add manager photo
  {
    $addFields: {
      manager: {
        $cond: {
          if: { $ne: ["$manager", null] },
          then: {
            _id: "$manager._id",
            firstName: "$manager.firstName",
            lastName: "$manager.lastName",
            email: "$manager.email",
            pic: { $arrayElemAt: ["$managerProfile.photo", 0] }
          },
          else: null
        }
      }
    }
  },
  
  // Add handler details with photos to each history item
  {
    $addFields: {
      history: {
        $map: {
          input: "$history",
          as: "hist",
          in: {
            $mergeObjects: [
              "$$hist",
              {
                handlerDetails: {
                  $let: {
                    vars: {
                      matchedHandler: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$handlerDetails",
                              as: "handler",
                              cond: { $eq: ["$$handler._id", "$$hist.handler"] }
                            }
                          },
                          0
                        ]
                      }
                    },
                    in: {
                      $cond: {
                        if: { $ne: ["$$matchedHandler", null] },
                        then: {
                          _id: "$$matchedHandler._id",
                          firstName: "$$matchedHandler.firstName",
                          lastName: "$$matchedHandler.lastName",
                          email: "$$matchedHandler.email",
                          pic: {
                            $let: {
                              vars: {
                                handlerProfile: {
                                  $arrayElemAt: [
                                    {
                                      $filter: {
                                        input: "$handlerProfiles",
                                        as: "profile",
                                        cond: { $eq: ["$$profile.user", "$$matchedHandler._id"] }
                                      }
                                    },
                                    0
                                  ]
                                }
                              },
                              in: "$$handlerProfile.photo"
                            }
                          }
                        },
                        else: null
                      }
                    }
                  }
                }
              }
            ]
          }
        }
      }
    }
  },
  
  // Remove temporary arrays
  { $project: { 
    handlerDetails: 0, 
    managerProfile: 0, 
    handlerProfiles: 0 
  } }
];








    // Search filter agar hai toh
    if (search) {
        const searchWithoutSpaces = search.replace(/\s+/g, '');  
      pipeline.push({
        $match: {
         


$or: [
        // Match full name without spaces
        {
          $expr: {
            $regexMatch: {
              input: { 
                $concat: [
                  { $ifNull: ["$manager.firstName", ""] }, 
                  { $ifNull: ["$manager.lastName", ""] }
                ] 
              },
              regex: searchWithoutSpaces,
              options: "i"
            }
          }
        },
        // Match email separately
        { "manager.email": { $regex: search, $options: "i" } },
        // Individual fields bhi search karo
        { "manager.firstName": { $regex: search, $options: "i" } },
        { "manager.lastName": { $regex: search, $options: "i" } }
      ]


        }
      });
    }

    // Count total documents (pagination ke liye)
    const countPipeline = [...pipeline, { $count: "total" }];
    const totalResult = await EmployeeRequest.aggregate(countPipeline);
    const total = totalResult.length > 0 ? totalResult[0].total : 0;

    // Main data with pagination
    pipeline.push(
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limitVal }
    );

    const requests = await EmployeeRequest.aggregate(pipeline);

    // Stats ke liye alag pipeline
    const statsPipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: "users",
          localField: "managerId",
          foreignField: "_id",
          as: "manager"
        }
      },
      { $unwind: { path: "$manager", preserveNullAndEmptyArrays: true } }
    ];

    // Agar search hai toh stats mein bhi apply karo
 


 if (search) {
  const searchWithoutSpaces = search.replace(/\s+/g, '');  
 
  
  statsPipeline.push({
    $match: {
      $or: [
        // Match full name without spaces
        {
          $expr: {
            $regexMatch: {
              input: { 
                $concat: [
                  { $ifNull: ["$manager.firstName", ""] }, 
                  { $ifNull: ["$manager.lastName", ""] }
                ] 
              },
              regex: searchWithoutSpaces,
              options: "i"
            }
          }
        },
        // Match email separately
        { "manager.email": { $regex: search, $options: "i" } },
        // Individual fields bhi search karo
        { "manager.firstName": { $regex: search, $options: "i" } },
        { "manager.lastName": { $regex: search, $options: "i" } }
      ]
    }
  });
}








    

    statsPipeline.push({
      $group: {
        _id: null,
        pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
        approved: { $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] } },
        rejected: { $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] } },
        fulfilled: { $sum: { $cond: [{ $eq: ["$status", "fulfilled"] }, 1, 0] } },
        highUrgency: { $sum: { $cond: [{ $eq: ["$urgency", "high"] }, 1, 0] } },
        mediumUrgency: { $sum: { $cond: [{ $eq: ["$urgency", "medium"] }, 1, 0] } },
        lowUrgency: { $sum: { $cond: [{ $eq: ["$urgency", "low"] }, 1, 0] } },
        total: { $sum: 1 },
      }
    });

    const stats = await EmployeeRequest.aggregate(statsPipeline);

    res.json({
      data: requests,
      total: total,
      page: parseInt(page),
      pages: Math.ceil(total / limitVal),
      stats: stats[0] || {
        pending: 0, approved: 0, rejected: 0, fulfilled: 0,
        highUrgency: 0, mediumUrgency: 0, lowUrgency: 0, total: 0,
      },
    });
  } catch (error) {
    console.error("Error fetching requests:", error);
    res.status(500).json({ message: error.message });
  }
});
 
 




















router.patch("/employeeRequests/:id", async (req, res) => {
  try {
    console.log(req.body);
    const { id } = req.params;

    // Get current request before update
    const currentRequest = await EmployeeRequest.findById(id)
      .populate("managerId")
      .populate("updatedBy")
      .populate("firstManager");

    if (!currentRequest) {
      return res.status(404).json({ message: "Request not found" });
    }

    // Prepare update data
    const updateData = {
      ...req.body,
      updatedAt: new Date(),
    };

    // Perform the update
    const updatedRequest = await EmployeeRequest.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    )
      .populate("managerId")
      .populate("updatedBy");

    // Prepare history entry
    const historyEntry = {
      handler: req.body.updatedBy || currentRequest.updatedBy,
      timestamp: new Date(),
    };

    // Determine action type and notes
    if (req.body.updatedBy) {
      // Assignment case
      historyEntry.action = "assign";
      historyEntry.notes = "New assignment";
    } else {
      // Regular update case
      historyEntry.action = "update";
      historyEntry.notes = "Request updated";

      // Special handling for status changes
      if (req.body.status && req.body.status !== currentRequest.status) {
        historyEntry.action = "status_change";
        historyEntry.notes = `Status changed from ${currentRequest.status} to ${req.body.status}`;
        historyEntry.field = "status";
        historyEntry.oldValue = currentRequest.status;
        historyEntry.newValue = req.body.status;

        // Specific notes for each status transition
        if (req.body.status === "approved") {
          historyEntry.notes = "Request approved";
        } else if (req.body.status === "rejected") {
          historyEntry.notes = "Request rejected";
        } else if (req.body.status === "pending") {
          historyEntry.notes = "Request set back to pending";
        } else if (req.body.status === "fulfilled") {
          historyEntry.notes = "Request fulfilled";
        }
      }
    }

    await EmployeeRequest.findByIdAndUpdate(id, {
      $push: { history: historyEntry },
    });

    // Send notifications based on the type of update

    if (req.body.status) {
  
      // Status change notification
      const notificationTitle = `Request ${req.body.status}`;
      const notificationMessage = `Your manpower request has been ${req.body.status}`;

      await createNotification({
        receiver: currentRequest.managerId._id,
        sender: req.body.updatedBy || currentRequest.updatedBy,
        title: notificationTitle,
        message: notificationMessage,
        type: "alert",
        link: `support/need-emp`,
      });

      // Send email notification for status change
 const subscribe = await Subscription.findOne({
      userId: currentRequest.managerId._id,
    });
    if (subscribe) {
      await sendPushNotification(
        JSON.stringify({
          title: notificationTitle,
          body: notificationMessage,
          url: `support/need-emp`,
        }),

        subscribe
      );
    }






    
      if (["approved", "rejected", "fulfilled"].includes(req.body.status)) {
        await getStatusUpdateEmail(
          currentRequest.managerId,
          currentRequest.updatedBy,
          updatedRequest
        );
      }
    } 
    
    
 if (
      req.body.updatedBy
       &&
      req.body.updatedBy != currentRequest.updatedBy._id
    ) {
      // Assignment notification
      await createNotification({
        receiver: req.body.updatedBy,
        sender: currentRequest.updatedBy._id,
        title: "New Request Assignment",
        message: `You have been assigned a new manpower request to review`,
        type: "task",
        link: `support/manager-request`,
      });

 const subscribe = await Subscription.findOne({
      userId: req.body.updatedBy,
    });
    if (subscribe) {
      await sendPushNotification(
        JSON.stringify({
            title: "New Request Assignment",
        body: `You have been assigned a new manpower request to review`,
          url: `support/need-emp`,
        }),

        subscribe
      );
    }


      // Send assignment email
      await getAssignmentEmail(
        currentRequest.managerId,
        updatedRequest.updatedBy,
        updatedRequest
      );
    }

    res.json(updatedRequest);
  } catch (error) {
    console.error("Error updating request:", error);
    res.status(400).json({ message: error.message });
  }
});

// Add candidate details (Admin)
router.patch("/:id/candidate", async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Only admins can add candidate details" });
    }

    const request = await EmployeeRequest.findByIdAndUpdate(
      req.params.id,
      {
        candidateDetails: req.body,
        status: "fulfilled",
        updatedAt: Date.now(),
      },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json(request);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});





router.get('/dashboard', async (req, res) => {
  try {
    const { status, urgency, updatedBy,dateRange } = req.query;
    
    // Build filter object
    const filters = {};
    
    if (status) filters.status = status;
    if (updatedBy) filters.updatedBy = updatedBy;
    if (urgency) filters.urgency = urgency;
    
    // Handle date range filter
    if (dateRange) {
      try {
        const dateRangeArray = JSON.parse(dateRange);
        if (dateRangeArray.length === 2) {
          filters.createdAt = {
            $gte: new Date(dateRangeArray[0]),
            $lte: new Date(dateRangeArray[1])
          };
        }
      } catch (error) {
        console.error('Error parsing date range:', error);
      }
    }
    
    // Get counts for different statuses
    const totalRequests = await EmployeeRequest.countDocuments(filters);
    const pendingRequests = await EmployeeRequest.countDocuments({ ...filters, status: 'pending' });
    const approvedRequests = await EmployeeRequest.countDocuments({ ...filters, status: 'approved' });
    const rejectedRequests = await EmployeeRequest.countDocuments({ ...filters, status: 'rejected' });
    const fulfilledRequests = await EmployeeRequest.countDocuments({ ...filters, status: 'fulfilled' });
    
    // Count requests by urgency
    const lowUrgencyRequests = await EmployeeRequest.countDocuments({ ...filters, urgency: 'low' });
    const mediumUrgencyRequests = await EmployeeRequest.countDocuments({ ...filters, urgency: 'medium' });
    const highUrgencyRequests = await EmployeeRequest.countDocuments({ ...filters, urgency: 'high' });
    
    // Get data for charts
    const statusData = [
      { name: 'Pending', value: pendingRequests },
      { name: 'Approved', value: approvedRequests },
      { name: 'Rejected', value: rejectedRequests },
      { name: 'Fulfilled', value: fulfilledRequests }
    ];
    
    const urgencyData = [
      { name: 'Low', value: lowUrgencyRequests },
      { name: 'Medium', value: mediumUrgencyRequests },
      { name: 'High', value: highUrgencyRequests }
    ];
    
    res.json({
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      fulfilledRequests,
      urgentRequests: highUrgencyRequests,
      statusData,
      urgencyData
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: error.message });
  }
});
 



module.exports = router;
