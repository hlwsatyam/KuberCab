const Application = require("../../models/jobs/applicationSchema");
const InterViewRound = require("../../models/jobs/InterviewRound");
const InterviewSession = require("../../models/jobs/InterviewSession");
const Onboarding = require("../../models/jobs/Onboarding");
const mongoose = require("mongoose");
const sendEmail = require("../../services/forgetpassmail");
const { EmailConfig } = require("../../helper/emailConfig");
const EmailNotification = require("../../models/setting/emailNotification");
const User = require("../../models/User");
 const ExcelJS = require("exceljs");
 
const { createNotification, sendPushNotification } = require("../../helper/l1");
const Subscription = require("../../models/Subscription");
const { mailFromInterviwerToHRaboutFeedback, RejectionMail } = require("../../services/RejectionMail");
const { application } = require("express");
// @desc    Get single interview session
// @route   GET /api/v1/interview/interviewSessions/:id
// @access  Private
exports.getInterviewSession = async (req, res, next) => {
  try {
    const interviewSessions = await InterviewSession.find({
      applicationId: req.params.id,
    })
      .populate("applicationId")
      .populate("interviewer")
      .populate("interviewRoundId");

    if (!interviewSessions || interviewSessions.length === 0) {
      return res.status(200).json([]);
    }

    res.status(200).json(interviewSessions);
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
};

// exports.getInterviewRoundsByInterviewer = async (req, res) => {
//   try {
//     const { userId } = req.params;

//     // Validate if userId is a valid ObjectId
//     if (!mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({ message: "Invalid user ID" });
//     }

//     const interviewRounds = await InterViewRound.find({ interviewer: userId })
//       .populate("interviewer", "name email")
//       .sort({ roundNumber: 1 });

//     res.status(200).json({
//       success: true,
//       data: interviewRounds,
//       message:
//         interviewRounds.length > 0
//           ? "Interview rounds fetched successfully"
//           : "No interview rounds found for this user",
//     });
//   } catch (error) {
//     console.error("Error fetching interview rounds:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error while fetching interview rounds",
//     });
//   }
// };

exports.getInterviewRoundsByInterviewer = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, startDate, endDate } = req.query;

    // Validate if userId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // Build query
    const query = InterViewRound.find({ interviewer: userId });

    // Add date filter if provided
    if (startDate && endDate) {
      query.where({
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      });
    }

    // Execute query with pagination
    const interviewRounds = await query
      .populate("interviewer", "name email")
      .sort({ roundNumber: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    // Get total count
    const total = await InterViewRound.countDocuments({ interviewer: userId });

    res.status(200).json({
      success: true,
      data: interviewRounds,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
      message:
        interviewRounds.length > 0
          ? "Interview rounds fetched successfully"
          : "No interview rounds found for this user",
    });
  } catch (error) {
    console.error("Error fetching interview rounds:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching interview rounds",
    });
  }
};


// exports.getInterviewByInterviewer = async (req, res) => {
//   try {
//     const { userId } = req.params;
//     const {
//       page = 1,
//       limit = 1,
//       startDate,
//       endDate,
//       search = "",
//       ["status[]"]: status,
//       "outcome[]": outcome,
//     } = req.query;

//     // Validate userId
//     if (!mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({ message: "Invalid user ID" });
//     }

//     // Build query object
//     const queryObj = { interviewer: new mongoose.Types.ObjectId(userId) };

//     // Filter by date range
//     if (startDate && endDate) {
//       queryObj.createdAt = {
//         $gte: new Date(startDate),
//         $lte: new Date(endDate),
//       };
//     }

//     // Filter by status
//     if (status) {
//       queryObj.status = status;
//     }

//     // Filter by outcome
//     if (outcome) {
//       queryObj.outcome = outcome;
//     }


//     let applicationFilter = {};
//     if (search) {
//       applicationFilter = {
//         $or: [
//           { name: { $regex: search, $options: "i" } },
//           { email: { $regex: search, $options: "i" } },
//           { phone: { $regex: search, $options: "i" } },
//         ],
//       };
//     }

//     // Step 1: Get applications assigned in interview sessions
//     const assignedApplicationIds = await InterviewSession.distinct(
//       "applicationId",
//       { interviewer: userId }
//     );

 
//     // Step 2: Filter applications by search (name/email/phone) + assigned only
//     let matchedApplications = [];
//     if (search) {
//       matchedApplications = await Application.find({
//         _id: { $in: assignedApplicationIds },
//         ...applicationFilter,
//       }).select("_id");
//     }

//     // Step 3: If search by createdBy also required
//     if (search) {
//       const applicantUsers = await User.find({
//         $or: [
//           { firstName: { $regex: search, $options: "i" } },
//           { lastName: { $regex: search, $options: "i" } },
//         ],
//       }).select("_id");

//       const createdByApplications = await Application.find({
//         _id: { $in: assignedApplicationIds },
//         createdBy: { $in: applicantUsers.map((u) => u._id) },
//       }).select("_id");

//       matchedApplications = [
//         ...matchedApplications,
//         ...createdByApplications,
//       ];
//     }

//     if (search) {
//       queryObj.applicationId = {
//         $in: matchedApplications.map((a) => a._id),
//       };
//     }

//     // Fetch data with pagination
//     const interviewSessions = await InterviewSession.find(queryObj)
//       .populate("interviewRoundId")
//        .populate({
//     path: "applicationId",
//     populate: {
//       path: "createdBy",  
//     },
//   })
//  .populate({
//         path: "question",
//         populate: {
//           path: "jobId",
//           populate: {
//             path: "interviewRounds.questions" 
//           }
//         }
//       })



//       .sort({ "interviewRoundId.roundNumber": 1, createdAt: -1 })
//       .skip((page - 1) * parseInt(limit))
//       .limit(parseInt(limit))
//       .lean();


// // Step 4: For each session, fetch all feedbacks of same application
// for (let session of interviewSessions) {
//   const allFeedbacks = await InterviewSession.find({
//     applicationId: session.applicationId._id,
//   })
//     .populate("interviewRoundId")
//     .populate("interviewer", "firstName lastName email") // interviewer details
//     .sort({ "interviewRoundId.roundNumber": 1 });
 
//   session.allFeedbacks = allFeedbacks;
// }

//     // Get total count
//     const total = await InterviewSession.countDocuments(queryObj);

//     res.status(200).json({
//       success: true,
//       data: interviewSessions,
//       pagination: {
//         currentPage: parseInt(page),
//         totalPages: Math.ceil(total / limit),
//         totalItems: total,
//         itemsPerPage: parseInt(limit),
//       },
//       message:
//         interviewSessions.length > 0
//           ? "Interview sessions fetched successfully"
//           : "No interview sessions found for this interviewer",
//     });
//   } catch (error) {
//     console.error("Error fetching interview sessions:", error);
//     res.status(500).json({
//       success: false,
//       message:
//         error.message || "Server error while fetching interview sessions",
//     });
//   }
// };







// @desc    Create new interview session
// @route   POST /api/v1/interview/interviewSessions
// @access  Private












exports.getInterviewByInterviewer = async (req, res) => {
  try {
    const { userId } = req.params;
    const {
      page = 1,
      limit = 10,
      startDate,
      endDate,
      search = "",
      ["status[]"]: status,
      "outcome[]": outcome,
    } = req.query;

    // Validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // Build query object - SINGLE QUERY
    const queryObj = { interviewer: new mongoose.Types.ObjectId(userId) };

    // Date filter
    if (startDate && endDate) {
      queryObj.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Status filter
    if (status) {
      queryObj.status = status;
    }

    // Outcome filter
    if (outcome) {
      queryObj.outcome = outcome;
    }

    // Search filter - SINGLE QUERY APPROACH
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      
      // Get matching applications in single query
      const matchingApplications = await Application.aggregate([
        {
          $match: {
            _id: { $in: await InterviewSession.distinct("applicationId", { interviewer: userId }) },
            $or: [
              { name: searchRegex },
              { email: searchRegex },
              { phone: searchRegex },
              { 
                createdBy: { 
                  $in: await User.distinct("_id", {
                    // $or: [
                    //   { firstName: searchRegex },
                    //   { lastName: searchRegex }
                    // ]




 $or: [
              { firstName: searchRegex },
              { lastName: searchRegex },
              { email: searchRegex },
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






                  }) 
                } 
              }
            ]
          }
        },
        { $project: { _id: 1 } }
      ]);

      queryObj.applicationId = { $in: matchingApplications.map(app => app._id) };
    }

    // SINGLE OPTIMIZED QUERY WITH ALL POPULATES
    const interviewSessions = await InterviewSession.find(queryObj)
      .populate("interviewRoundId")
      .populate({
        path: "applicationId",
        populate: [
          {
            path: "createdBy",
            select: "firstName lastName email"
          },
          {
            path: "jobId",
            select: "title interviewRounds",
            populate: {
              path: "interviewRounds.questions"
            }
          }
        ]
      })
      .populate("interviewer", "firstName lastName email")
      .sort({ "interviewRoundId.roundNumber": 1, createdAt: -1 })
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .lean();

    // BATCH PROCESSING FOR FEEDBACKS - SINGLE QUERY
    if (interviewSessions.length > 0) {
      const applicationIds = interviewSessions.map(session => session.applicationId._id);
      
      // Get all feedbacks in single query
      const allFeedbacks = await InterviewSession.find({
        applicationId: { $in: applicationIds }
      })
        .populate("interviewRoundId")
        .populate("interviewer", "firstName lastName email")
        .sort({ "interviewRoundId.roundNumber": 1 })
        .lean();

      // Create feedbacks map for fast lookup
      const feedbacksMap = new Map();
      allFeedbacks.forEach(feedback => {
        const appId = feedback.applicationId.toString();
        if (!feedbacksMap.has(appId)) {
          feedbacksMap.set(appId, []);
        }
        feedbacksMap.get(appId).push(feedback);
      });

      // Fast mapping with interview round details
      interviewSessions.forEach(session => {
        // Add feedbacks from map
        session.allFeedbacks = feedbacksMap.get(session.applicationId._id.toString()) || [];
        
        // Extract interview round details from job
        if (session.question && session.applicationId?.jobId?.interviewRounds) {
          const interviewRound = session.applicationId.jobId.interviewRounds.find(
            round => round._id.toString() === session.question.toString()
          );
          if (interviewRound) {
            session.interviewRoundDetails = {
              _id: interviewRound._id,
              roundName: interviewRound.roundName,
              roundNumber: interviewRound.roundNumber,
              questions: interviewRound.questions,
              required: interviewRound.required
            };
          }
        }
        
        // Cleanup heavy data if needed
        if (session.applicationId?.jobId) {
          session.jobTitle = session.applicationId.jobId.title;
          // delete session.applicationId.jobId; // Uncomment if you don't need full job data
        }
      });
    }

    // Get total count
    const total = await InterviewSession.countDocuments(queryObj);

    res.status(200).json({
      success: true,
      data: interviewSessions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
      message: interviewSessions.length > 0
        ? "Interview sessions fetched successfully"
        : "No interview sessions found for this interviewer",
    });
  } catch (error) {
    console.error("Error fetching interview sessions:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error while fetching interview sessions",
    });
  }
};



















exports.createInterviewSession = async (req, res, next) => {
  try {
    const {
      interviewRoundId,
      interviewer,question,
      applicationId,
      timeRange,
      meetingLink,
      notes,
    } = req.body;


 


    // Validate required fields
    if (
      !interviewRoundId ||
      !applicationId ||
      !interviewer ||
      !timeRange ||
      !Array.isArray(timeRange) ||
      timeRange.length !== 2
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: interviewRoundId,interviewerId, applicationId, and timeRange are required",
      });
    }

    const [startTime, endTime] = timeRange;
 
    // Check if application exists
    const application = await Application.findById(applicationId).populate(
      "createdBy"
    );
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "No application found with that ID",
      });
    }

    // Get interview round with interviewer
    const interviewRound = await InterViewRound.findById(interviewRoundId);

    if (!interviewRound) {
      return res.status(404).json({
        success: false,
        message: "No interview round found with that ID",
      });
    }

    const interviewerDetails = await User.findById(interviewer);
    if (!interviewerDetails) {
      return res.status(404).json({
        success: false,
        message: "No interviewer found with that ID",
      });
    }









const existingRoundSession = await InterviewSession.findOne({
  applicationId: applicationId,
  interviewRoundId: interviewRoundId,
});

if (existingRoundSession) {
  return res.status(400).json({
    success: false,
    message: `This round "(${interviewRound?.name})" is already scheduled for this candidate`,
    conflictWith: existingRoundSession._id,
  });
}

// Check if interviewer is already scheduled for this application
const existingInterviewerSession = await InterviewSession.findOne({
  applicationId: applicationId,
  interviewer: interviewer,
});

if (existingInterviewerSession) {
  return res.status(400).json({
    success: false,
    message: `${interviewerDetails.firstName} is already scheduled with this candidate`,
    conflictWith: existingInterviewerSession._id,
  });
}





 












    // Create new session
    const interviewSession = await InterviewSession.create({
      applicationId,
      interviewRoundId,
      interviewer: interviewer,
      startTime,question,
      endTime,
      meetingLink: meetingLink || "",
      notes: notes || "",
      status: "scheduled",
    });

    // Push interview session to existing onboarding or create new
    const existingOnboarding = await Onboarding.findOne({ applicationId });

    if (existingOnboarding) {
      existingOnboarding.InterviewSession.push(interviewSession._id);
      await existingOnboarding.save();
    } else {
      const newOnboarding = new Onboarding({
        applicationId,
        InterviewSession: [interviewSession._id],
      });
      await newOnboarding.save();
    }

    const allNotification = await EmailNotification.findOne().lean();

    const recipients = [];

    if (allNotification?.interviewInitiateApplicant && application?.email) {
      recipients.push(application.email);
    }

    if (
      allNotification.interviewInitiateInterviewer &&
      interviewerDetails?.email
    ) {
      recipients.push(interviewerDetails?.email);
    }

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients,
      subject: "Zeelab - Interview Schedule Confirmation",
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <div style="background-color: #007bff; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0;">Zeelab Interview Scheduled</h2>
              <p style="margin: 0; font-size: 14px;">We're excited to move forward with this interview round!</p>
            </div>
            <div style="padding: 30px;">
              <h3 style="color: #333;">Hello,</h3>
              <p style="color: #555;">We are pleased to inform you that the following interview has been scheduled:</p>
              <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <tr>
                  <td style="padding: 10px; font-weight: bold; color: #333; width: 30%;">👤 Candidate:</td>
                  <td style="padding: 10px; color: #555;">${
                    application?.name || "N/A"
                  }</td>
                </tr>
                <tr>
                  <td style="padding: 10px; font-weight: bold; color: #333; width: 30%;">☎ Details:</td>
                  <td style="padding: 10px; color: #555;">${
                    interviewRound?.name || "N/A"
                  }</td>
                </tr>
                <tr>
                  <td style="padding: 10px; font-weight: bold; color: #333; width: 30%;">✎ Round No:</td>
                  <td style="padding: 10px; color: #555;">${
                    interviewRound?.roundNumber || "N/A"
                  }</td>
                </tr>
                <tr style="background-color: #f9f9f9;">
                  <td style="padding: 10px; font-weight: bold; color: #333;">🧑‍💼 Interviewer:</td>
                  <td style="padding: 10px; color: #555;">${
                    interviewerDetails?.fullName ||
                    interviewerDetails?.firstName ||
                    "N/A"
                  }</td>
                </tr>
                <tr>
                  <td style="padding: 10px; font-weight: bold; color: #333;">🕒 Start Time:</td>
                  <td style="padding: 10px; color: #555;">${new Date(
                    startTime
                  ).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                </tr>
                <tr style="background-color: #f9f9f9;">
                  <td style="padding: 10px; font-weight: bold; color: #333;">⏰ End Time:</td>
                  <td style="padding: 10px; color: #555;">${new Date(
                    endTime
                  ).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                </tr>
                ${
                  meetingLink
                    ? `
                <tr>
                  <td style="padding: 10px; font-weight: bold; color: #333;">📍 Meeting Link:</td>
                  <td style="padding: 10px;"><a href="${meetingLink}" style="color: #007bff; word-break: break-all;">${meetingLink}</a></td>
                </tr>`
                    : ""
                }
              </table>
              <p style="margin-top: 30px; color: #777;">Please be prepared and on time. If you have any questions, feel free to reach out to our team.</p>
              <p style="color: #007bff; font-weight: 500;">All the best!</p>
              <p style="color: #333;"><strong>– Zeelab Team</strong></p>
            </div>
            <div style="background-color: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #888;">
              © ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);

    await createNotification({
      receiver: interviewerDetails?._id,
      sender: application?.createdBy?._id,
      title: `New Interview assign`,
      message: `${
        application?.createdBy?.firstName || "Someone"
      } assign a new interview`,
      type: "alert",
      link: ``,
    });

    const subscribe = await Subscription.findOne({
      userId: interviewerDetails?._id,
    });
    if (subscribe) {
      await sendPushNotification(
        JSON.stringify({
          title: `New Interview assign`,
          body: `${
            application?.createdBy?.firstName || "Someone"
          } assign a new interview`,
          url: ``,
        }),
        subscribe
      );
    }

    res.status(201).json({
      success: true,
      message: "Interview created",
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

// @desc    Update interview session
// @route   PUT /api/v1/interview/interviewSessions/:id
// @access  Private
exports.updateInterviewSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
 
// Check if interviewer is already scheduled for this application



    // Handle timeRange if provided
    if (updateData.timeRange) {
      if (!Array.isArray(updateData.timeRange)) {
        return res.status(400).json({
          success: false,
          message: "timeRange must be an array [startTime, endTime]",
        });
      }
      if (updateData.timeRange.length !== 2) {
        return res.status(400).json({
          success: false,
          message:
            "timeRange must contain exactly 2 elements [startTime, endTime]",
        });
      }
      updateData.startTime = updateData.timeRange[0];
      updateData.endTime = updateData.timeRange[1];
      delete updateData.timeRange;
    }

const user=await User.findOne({_id: updateData.interviewer, isActive:true})

if (!user) {
  return res.status(400).json({
    success: false,
    message: `interviwer is not available or deactive interviwer`,
    conflictWith: user._id,
  });
}


const existingInterviewerSession = await InterviewSession.findOne({
  applicationId: updateData.applicationId,
  interviewer: updateData.interviewer,
});

if (existingInterviewerSession) {
  return res.status(400).json({
    success: false,
    message: `${user.firstName} is already scheduled with this candidate`,
    conflictWith: existingInterviewerSession._id,
  });
}


    const session = await InterviewSession.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "No interview session found with that ID",
      });
    }

    res.status(200).json({
      success: true,
      message: "Interview updated successfully",
      data: session,
    });
  } catch (err) {
    console.log(err)
    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
};

exports.updateInterviewSessionStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, isOutCome } = req.body;

    const session = await InterviewSession.findById(id)
      .populate({
        path: "applicationId",
        populate: {
          path: "createdBy",
        },
      })
      .populate("interviewer");
   
    if (!session) {
      return res.status(404).json({
        success: false,
        message: "No interview session found with that ID",
      });
    }

   
    // Outcome update has priority if isOutCome is true
    if (isOutCome) {
      if (req?.body?.status?.ratings) {
        await InterviewSession.findByIdAndUpdate(id, req.body.status);

        await createNotification({
          receiver: session?.applicationId?.createdBy?._id,
          sender: session?.interviewer?._id,
          title: `Feedback Received From ${
            session?.interviewer?.firstName || "Someone"
          }`,
          message: `${
            session?.interviewer?.firstName || "Someone"
          } has provided feedback on application`,
          type: "alert",
          link: `recruitment/application?id=${session?.applicationId?._id}`,
        });

        const subscribe = await Subscription.findOne({
          userId: session?.applicationId?.createdBy?._id,
        });
        if (subscribe) {
          await sendPushNotification(
            JSON.stringify({
              title: `Feedback Received From ${
                session?.interviewer?.firstName || "Someone"
              }`,
              body: `${
                session?.interviewer?.firstName || "Someone"
              } has provided feedback on application`,
              url: `recruitment/application?id=${session?.applicationId?._id}`,
            }),
            subscribe
          );
        }

        return res.status(200).json({
          success: true,
          message: "Feedback Updated!",
        });
      }

      const validOutcome = ["selected", "not_intrested" ,  "rejected", "hold"];
      if (!validOutcome.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid outcome value. Allowed: selected, rejected, hold",
        });
      }
      session.outcome = status;
    }
    // Status update
    else {
      session.status = status;
    }

    await session.save();

    await createNotification({
      receiver: session?.applicationId?.createdBy?._id,
      sender: session?.interviewer?._id,
      title: `Feedback Received From ${
        session?.interviewer?.firstName || "Someone"
      }`,
      message: `${
        session?.interviewer?.firstName || "Someone"
      } has provided feedback on application`,
      type: "alert",
      link: `recruitment/application?id=${session?.applicationId?._id}`,
    });

    const subscribe = await Subscription.findOne({
      userId: session?.applicationId?.createdBy?._id,
    });
    if (subscribe) {
      await sendPushNotification(
        JSON.stringify({
          title: `Feedback Received From ${
            session?.interviewer?.firstName || "Someone"
          }`,
          body: `${
            session?.interviewer?.firstName || "Someone"
          } has provided feedback on application`,
          url: `recruitment/application?id=${session?.applicationId?._id}`,
        }),
        subscribe
      );
    }

    return res.status(200).json({
      success: true,
      message: "Interview session updated successfully",
      data: session,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: err.message,
    });
  }
};




















 



   










 
 





exports.updateInterviewSessionStatusBySingleHit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, outcome, comments, answer } = req.body;
    
    // Find session with application details
    const session = await InterviewSession.findById(id)
      .populate({
        path: "applicationId",
        populate: { path: "createdBy" }
      })
      .populate("interviewer");
   
    if (!session) {
      return res.status(404).json({
        success: false,
        message: "No interview session found with that ID",
      });
    }

 

    // Check if any answer has isCorrect: false
    const hasWrongAnswer = Array.isArray(answer)  && answer.some(item => item.isCorrect === false);

    // If outcome is provided
       if (status ==="scheduled") {
        return res.status(400).json({
          success: false,
          message: "please select some other status",
        });
      }


      const validOutcome = ["selected", "not_intrested", "rejected", "hold"];
      if (status ==="selected" &&  !validOutcome.includes(outcome)) {
        return res.status(400).json({
          success: false,
          message: "Invalid outcome value",
        });
      }

      // Auto reject if any wrong answer found
      const finalOutcome = hasWrongAnswer ? "rejected" : outcome;

      // Prepare update data
   const updateData = {
  ...(finalOutcome && { outcome: finalOutcome }),
  ...(status && { status }),
  ...(comments && { comments }),
  ...(answer && { answer }),
    isFeedbackReceived: true
};

      // Update session
      const updatedSession = await InterviewSession.findByIdAndUpdate(
        id, 
        updateData, 
        { new: true }
      );

      // Send rejection email if auto-rejected due to wrong answers
      if (hasWrongAnswer && session.applicationId) {
       await Application.findByIdAndUpdate(session.applicationId._id,{status:'rejected'} ) 
       
        await RejectionMail({
          email: session?.applicationId.email,
          name: session.applicationId.name
        });
      }

      // Send notifications to HR
      await sendFeedbackNotifications(session, finalOutcome);

      return res.status(200).json({
        success: true,
        message: hasWrongAnswer ? "Candidate auto-rejected due to your feedback" : "Feedback Updated!",
        data: updatedSession
      });
   
   
   

  } catch (err) {
    console.error("Error updating interview session:", err);
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

// Helper function to send notifications
async function sendFeedbackNotifications(session, outcome) {
 
  // Create notification for HR
  await createNotification({
    receiver: session?.applicationId?.createdBy?._id,
    sender: session?.interviewer?._id,
    title: `Feedback Received From ${session?.interviewer?.firstName || "Someone"}`,
    message: `${session?.interviewer?.firstName || "Someone"} has provided feedback on application`,
    type: "alert",
    link: `recruitment/application?id=${session?.applicationId?._id}`,
  });

  // Send push notification to HR
  const subscribe = await Subscription.findOne({
    userId: session?.applicationId?.createdBy?._id,
  });
  if (subscribe) {
    await sendPushNotification(
      JSON.stringify({
        title: `Feedback Received From ${session?.interviewer?.firstName || "Someone"}`,
        body: `${session?.interviewer?.firstName || "Someone"} has provided feedback on application`,
        url: `recruitment/application?id=${session?.applicationId?._id}`,
      }),
      subscribe
    );
  }

  // Send email to HR about feedback
  if (session?.applicationId?.createdBy && session?.interviewer) {
    await mailFromInterviwerToHRaboutFeedback(
      { _id:session?.applicationId._id,
        outcome: outcome,
        comments: session.comments || "No comments provided",
        date: new Date().toISOString()
      },
      session.applicationId.createdBy,
      session.interviewer
    );
  }
}













































// @desc    Delete interview session
// @route   DELETE /api/v1/interview/interviewSessions/:id
// @access  Private
exports.deleteInterviewSession = async (req, res, next) => {
  try {
    const session = await InterviewSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: "No interview session found with that ID",
      });
    }
    await Onboarding.findOneAndUpdate(
      { applicationId: session.applicationId },
      { $pull: { InterviewSession: session._id } }
    );

    await session.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
};

// @desc    Get interview sessions for a specific application
// @route   GET /api/v1/interview/interviewSessions/application/:applicationId
// @access  Private
exports.getSessionsForApplication = async (req, res, next) => {
  try {
    const sessions = await InterviewSession.find({
      applicationId: req.params.applicationId,
    })
      .populate({
        path: "interviewRoundId", // correct field name in InterviewSession
        populate: {
          path: "interviewer", // nested field inside InterviewRound
          model: "User", // make sure 'User' is the correct model name
        },
      })
      .populate("applicationId") // optional: if you want full application details
      .sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
};

// controllers/interviewSessionController.js

// Get statistics for ongoing interviews
exports.getInterviewStats = async (req, res) => {
  try {
    const { createdBy } = req.params;

    // Get all applications created by this user
    const applications = await Application.find({ createdBy });

    const applicationIds = applications.map((app) => app._id);

    const stats = await InterviewSession.aggregate([
      {
        $match: {
          applicationId: { $in: applicationIds },
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const total = await InterviewSession.countDocuments({
      applicationId: { $in: applicationIds },
    });

    const formattedStats = {
      total,
      scheduled: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0,
      rescheduled: 0,
    };

    stats.forEach((stat) => {
      formattedStats[stat._id] = stat.count;
    });

    res.status(200).json(formattedStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get filtered interview sessions with Mongoose pagination
exports.getInterviewSessions = async (req, res) => {
  try {
    const { createdBy } = req.params;
    const {
      page = 1,
      limit = 10,
      status,
      interviewRoundSelect,
      outcomeFilter,
      candidateName,
      sortField = "updatedAt",
      sortOrder = "desc",
      startDate,
      endDate,
    } = req.query;

    // Convert page and limit to numbers
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const skip = (pageNumber - 1) * limitNumber;

    // Get all applications created by this user
    const applications = await Application.find({ createdBy });
    const applicationIds = applications.map((app) => app._id);

    // Build the base query
    let query = { applicationId: { $in: applicationIds } };

    // Add filters
    if (status) query.status = status;
    if (interviewRoundSelect) query.interviewRoundId = interviewRoundSelect;
if (outcomeFilter) {
  
  const outcomeArray = outcomeFilter.split(",").map(item => item.trim());

  query.outcome = { $in: outcomeArray };
}

    // if (interviewer) query.interviewer = mongoose.Types.ObjectId(interviewer);

    // Date filter
    if (startDate && endDate) {
      query.startTime = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Candidate name filter (search in applications)
//     if (candidateName) {
//       const uniqueInterviewerIds = await InterviewSession.distinct(
//         "interviewer",
//         applicationIds.createdBy:createdBy
//       );
  
// console.log(uniqueInterviewerIds)
//       const nameFilteredInterviwers = await User.find({
//         _id: { $in: uniqueInterviewerIds },
//         firstName: { $regex: candidateName, $options: "i" },
//       });
//     const nameFilteredApps = await Application.find({
//     createdBy: new mongoose.Types.ObjectId(createdBy),
//     name: { $regex: candidateName, $options: "i" },
//   });
//  if (nameFilteredApps.length > 0) {
//     query.applicationId = { $in: nameFilteredApps.map(app => app._id) };
//   }

//   if (nameFilteredInterviwers.length > 0) {
//     query.interviewer = { $in: nameFilteredInterviwers.map(user => user._id) };
//   }
//     }






 if (candidateName) {
  // 1. Get all applications by createdBy
  const applicationIds = await Application.find(
    { createdBy: new mongoose.Types.ObjectId(createdBy) },
    { _id: 1 }
  ).lean();
  const appIds = applicationIds.map(app => app._id);

  // 2. Find matching interviewers
  const uniqueInterviewerIds = await InterviewSession.distinct("interviewer", {
    applicationId: { $in: appIds },
  });

  const nameFilteredInterviwers = await User.find({
    _id: { $in: uniqueInterviewerIds },
    $or: [
      { firstName: { $regex: candidateName, $options: "i" } },
      { lastName: { $regex: candidateName, $options: "i" } },
      {
        $expr: {
          $regexMatch: {
            input: { $concat: ["$firstName", " ", "$lastName"] },
            regex: candidateName,
            options: "i",
          },
        },
      },
    ],
  });

  // 3. Find matching applications (candidates)
  const nameFilteredApps = await Application.find({
    createdBy: new mongoose.Types.ObjectId(createdBy),
    name: { $regex: candidateName, $options: "i" },
  });

  // 4. Build OR query for InterviewSession
  const orConditions = [];

  if (nameFilteredApps.length > 0) {
    orConditions.push({
      applicationId: { $in: nameFilteredApps.map(app => app._id) },
    });
  }

  if (nameFilteredInterviwers.length > 0) {
    orConditions.push({
      interviewer: { $in: nameFilteredInterviwers.map(user => user._id) },
    });
  }

  if (orConditions.length > 0) {
    query.$or = orConditions; // 👈 important: now both will be checked
  }

 else {
    // 👇 Important: agar koi match hi nahi mila
    query._id = null; // ensure no results
  }

}













    // Create sort object
    const sort = {};
    sort[sortField] = sortOrder === "desc" ? -1 : 1;

    // Get total count
    const total = await InterviewSession.countDocuments(query);

    // Get paginated results
    const docs = await InterviewSession.find(query)
      .populate([
        {
          path: "applicationId",
          select: "name position currentLocation email ",
          populate: {
            path: "jobId",
            select: "title",
          },
        },
        { path: "interviewer", select: "firstName" },
        { path: "interviewRoundId", select: "name" },
      ])
      .sort(sort)
      .skip(skip)
      .limit(limitNumber);

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limitNumber);
    const hasNextPage = pageNumber < totalPages;
    const hasPrevPage = pageNumber > 1;

    res.status(200).json({
      docs,
      total,
      limit: limitNumber,
      page: pageNumber,
      totalPages,
      hasNextPage,
      hasPrevPage,
      pagingCounter: (pageNumber - 1) * limitNumber + 1,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



exports.exportOngoingSessions = async (req, res) => {
  try {
    const { createdBy } = req.params;

    // Get all applications created by this user
    const applications = await Application.find({ createdBy });
    const applicationIds = applications.map((app) => app._id);

    // Fetch all sessions (ongoing + others if needed)
    const query = { applicationId: { $in: applicationIds } };

    const sessions = await InterviewSession.find(query)
      .populate([
        {
          path: "applicationId",
          populate: { path: "jobId", select: "title" },
        },
        { path: "interviewer", select: "firstName email contactNumber" },
        { path: "interviewRoundId", select: "name" },
      ])
      .sort({ startTime: 1 });

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("All Interviews");

    // Define headers (Application + InterviewSession)
    worksheet.columns = [
      // From Application
      { header: "Candidate Name", key: "name", width: 25 },
      { header: "Email", key: "email", width: 25 },
      { header: "Phone", key: "phone", width: 20 },
      { header: "Current Location", key: "currentLocation", width: 20 },
      { header: "Division", key: "division", width: 20 },
      { header: "Position", key: "position", width: 20 },
      { header: "Zone", key: "zone", width: 20 },
      { header: "Salary", key: "salary", width: 20 },
      { header: "Experience", key: "experience", width: 20 },
      { header: "Education", key: "education", width: 20 },
      { header: "Current Company", key: "currentCompany", width: 25 },
      { header: "Gender", key: "gender", width: 15 },
      { header: "DOB", key: "dob", width: 20 },
      { header: "Weaknesses", key: "weaknesses", width: 25 },
      { header: "Resume", key: "resume", width: 25 },
      { header: "Cover Letter", key: "coverLetter", width: 25 },
      { header: "Application Status", key: "applicationStatus", width: 20 },
      { header: "Applied At", key: "appliedAt", width: 25 },

      // From InterviewSession
      { header: "Round", key: "round", width: 20 },
      { header: "Interviewer", key: "interviewer", width: 20 },
      { header: "Interview Status", key: "status", width: 20 },
      { header: "Start Time", key: "startTime", width: 25 },
      { header: "End Time", key: "endTime", width: 25 },
      { header: "Outcome", key: "outcome", width: 20 },
      { header: "Comments", key: "comments", width: 25 },
      { header: "Notes", key: "notes", width: 25 },
      { header: "Meeting Link", key: "meetingLink", width: 30 },
      { header: "Recording Link", key: "recordingLink", width: 30 },
    ];

    // Add rows
    sessions.forEach((session) => {
      const app = session.applicationId || {};

      worksheet.addRow({
        // Application fields
        name: app.name || "N/A",
        email: app.email || "N/A",
        phone: app.phone || "N/A",
        currentLocation: app.currentLocation || "N/A",
        division: app.division || "N/A",
        position: app.position || "N/A",
        zone: app.zone || "N/A",
        salary: app.salary || "N/A",
        experience: app.experience || "N/A",
        education: app.education || "N/A",
        currentCompany: app.currentCompany || "N/A",
        gender: app.gender || "N/A",
        dob: app.dob ? new Date(app.dob).toLocaleDateString() : "N/A",
        weaknesses: app.weaknesses || "N/A",
        resume: app.resume || "N/A",
        coverLetter: app.coverLetter || "N/A",
        applicationStatus: app.status || "N/A",
        appliedAt: app.appliedAt
          ? new Date(app.appliedAt).toLocaleString()
          : "N/A",

        // InterviewSession fields
        round: session.interviewRoundId?.name || "N/A",
        interviewer: session.interviewer?.firstName || "N/A",
        status: session.status,
        startTime: session.startTime
          ? new Date(session.startTime).toLocaleString()
          : "N/A",
        endTime: session.endTime
          ? new Date(session.endTime).toLocaleString()
          : "N/A",
        outcome: session.outcome,
        comments: session.comments || "N/A",
        notes: session.notes || "N/A",
        meetingLink: session.meetingLink || "N/A",
        recordingLink: session.recordingLink || "N/A",
      });
    });

    // Set response headers
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=all_interviews_${Date.now()}.xlsx`
    );

    // Send Excel file
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};













// @desc    Get interview sessions for a specific interviewer
// @route   GET /api/v1/interview/interviewSessions/interviewer/:interviewerId
// @access  Private
exports.getSessionsForInterviewer = async (req, res, next) => {
  try {
    const { from, to } = req.query;

    let query = InterviewSession.find({
      interviewerId: req.params.interviewerId,
    })
      .populate("application")
      .populate("interviewRound");

    if (from && to) {
      query = query
        .where("startTime")
        .gte(new Date(from))
        .where("endTime")
        .lte(new Date(to));
    }

    const sessions = await query.sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
};
