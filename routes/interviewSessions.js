const express = require("express");
const {
  getInterviewSession,
  createInterviewSession,
  updateInterviewSession,
  deleteInterviewSession,
  getSessionsForApplication,
  getSessionsForInterviewer,
  updateInterviewSessionStatus,
  getInterviewRoundsByInterviewer,
  getInterviewByInterviewer,
  getInterviewSessions,
  getInterviewStats,
  exportOngoingSessions,
  updateInterviewSessionStatusBySingleHit,
} = require("../controllers/jobs/interviewSessionController");
const InterviewSession = require("../models/jobs/InterviewSession");
const router = express.Router();

router.route("/").post(createInterviewSession);

router
  .route("/:id")
  .get(getInterviewSession)
  .put(updateInterviewSession)
  .patch(updateInterviewSessionStatus)
  .delete(deleteInterviewSession);
  
router
  .route("/updateonsignleHit/:id")
 
  .patch(updateInterviewSessionStatusBySingleHit)
 

router.route("/:applicationId").get(getSessionsForApplication);
router.route("/stats/:createdBy").get(getInterviewStats);
router.route("/sessionList/:createdBy").get(getInterviewSessions);
router.get("/exportOngoing/:createdBy", exportOngoingSessions);
router
  .route("/interview-rounds/by-interviewer/:userId")
  .get(getInterviewRoundsByInterviewer);
router
  .route("/by-interviewer/:userId")
  .get(getInterviewByInterviewer);
router.route("/:interviewerId").get(getSessionsForInterviewer);




 






router.get('/get/feedback/new-feedback/:hrId', async (req, res) => {
  try {
    const { hrId } = req.params;

    // Find sessions where:
    // 1. Feedback received but HR ne nahi dekha
    // 2. Application created by this HR
    // 3. Outcome decided
    const newFeedbackSessions = await InterviewSession.find({
      isFeedbackReceived: true,
      isHRViewed: false,
   interviewer: { $ne: hrId }
    })

    .populate({
      path: 'applicationId',
      select: 'name email createdBy',
      match: { createdBy: hrId }  
    })
    .populate('interviewer', 'firstName email')
    .sort({ updatedAt: -1 })
    .limit(1);
  
    // Filter out sessions where applicationId is null (other HRs)
    const filteredSessions = newFeedbackSessions.filter(session => 
      session.applicationId !== null
    );

    res.status(200).json({
      success: true,
      data: filteredSessions
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Mark as viewed by HR
router.patch('/mark-hr-viewed/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { hrId } = req.body; // HR user ID

    const updatedSession = await InterviewSession.findByIdAndUpdate(
      sessionId,
      {
        isHRViewed: true,
        hrViewedAt: new Date(),
        hrViewedBy: hrId
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: updatedSession
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});















module.exports = router;