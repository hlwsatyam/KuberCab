const express = require('express');
const router = express.Router();
const InterviewSession = require('../models/jobs/InterviewSession');
const InterviewRound = require('../models/jobs/InterviewRound');
const Application = require('../models/jobs/applicationSchema');
const User = require('../models/User');
 
 

// Get all interview sessions for an interviewer with filtering and pagination
router.get('/interview-sessions/interviewer', async (req, res) => {
    
  try {
    const {
      page = 1,
      limit = 10,
      status,
      user,
      outcome,
      startDate,
      endDate,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { interviewer: user};
    
    if (status) filter.status = status;
    if (outcome) filter.outcome = outcome;
    
    // Date range filter
    if (startDate && endDate) {
      filter.startTime = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    // Search filter (by candidate name or position title)
    if (search) {
      const applications = await Application.find({
        $or: [
          { 'candidateId.name': { $regex: search, $options: 'i' } },
          { 'jobId.title': { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      
      filter.applicationId = { $in: applications.map(app => app._id) };
    }

    // Calculate skip for pagination
    const skip = (page - 1) * limit;
    
    // Sort configuration
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get interviews with populated data
    const interviews = await InterviewSession.find(filter)
      .populate({
        path: 'applicationId',
        populate: [
          
          { path: 'jobId', select: 'title department' }
        ]
      })
      .populate('interviewRoundId', 'name')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
console.log(interviews)
    // Get total count for pagination
    const totalCount = await InterviewSession.countDocuments(filter);

    // Get status counts for statistics
    const statusCounts = await InterviewSession.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Get outcome counts for statistics
    const outcomeCounts = await InterviewSession.aggregate([
      { $match: filter },
      { $group: { _id: '$outcome', count: { $sum: 1 } } }
    ]);

    // Format the response data
    const formattedStatusCounts = {};
    statusCounts.forEach(item => {
      formattedStatusCounts[item._id] = item.count;
    });

    const formattedOutcomeCounts = {};
    outcomeCounts.forEach(item => {
      formattedOutcomeCounts[item._id] = item.count;
    });

    res.json({
      data: interviews,
      totalCount,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalCount / limit),
      statusCounts: formattedStatusCounts,
      outcomeCounts: formattedOutcomeCounts
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message });
  }
});

// Get a specific interview session
router.get('/interview-sessions/:id', async (req, res) => {
  try {
    const interview = await InterviewSession.findById(req.params.id)
      .populate({
        path: 'applicationId',
        populate: [
          { path: 'candidateId', select: 'name email' },
          { path: 'jobId', select: 'title department' }
        ]
      })
      .populate('interviewRoundId', 'name questions');

    if (!interview) {
      return res.status(404).json({ message: 'Interview session not found' });
    }

    res.json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});




// Update an interview session (for feedback submission)
router.patch('/interview-sessions/:id', async (req, res) => {
  try {
    const { ratings, answer, comments, outcome, notes, status } = req.body;
    
    const updatedInterview = await InterviewSession.findByIdAndUpdate(
      req.params.id,
      {
        ratings,
        answer,
        comments,
        outcome,
        notes,
        status,
        completedAt: status === 'completed' ? new Date() : undefined
      },
      { new: true, runValidators: true }
    ).populate({
      path: 'applicationId',
      populate: [
        { path: 'candidateId', select: 'name email' },
        { path: 'jobId', select: 'title department' }
      ]
    });

    if (!updatedInterview) {
      return res.status(404).json({ message: 'Interview session not found' });
    }

    res.json(updatedInterview);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});




// Get interview round details
router.get('/interview-rounds/:id', async (req, res) => {
  try {
    const interviewRound = await InterviewRound.findById(req.params.id);
    
    if (!interviewRound) {
      return res.status(404).json({ message: 'Interview round not found' });
    }

    res.json(interviewRound);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all interview rounds
router.get('/interview-rounds', async (req, res) => {
  try {
    const interviewRounds = await InterviewRound.find({ isActive: true })
      .select('name roundNumber description duration')
      .sort('roundNumber');

    res.json(interviewRounds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new interview session
router.post('/interview-sessions', async (req, res) => {
  try {
    const {
      applicationId,
      interviewRoundId,
      interviewer,
      startTime,
      endTime,
      meetingLink
    } = req.body;

    // Check if the application exists
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if the interview round exists
    const interviewRound = await InterviewRound.findById(interviewRoundId);
    if (!interviewRound) {
      return res.status(404).json({ message: 'Interview round not found' });
    }

    // Check if the interviewer exists
    const interviewerUser = await User.findById(interviewer);
    if (!interviewerUser) {
      return res.status(404).json({ message: 'Interviewer not found' });
    }

    const newInterview = new InterviewSession({
      applicationId,
      interviewRoundId,
      interviewer,
      startTime,
      endTime,
      meetingLink
    });

    const savedInterview = await newInterview.save();
    await savedInterview.populate([
      {
        path: 'applicationId',
        populate: [
          { path: 'candidateId', select: 'name email' },
          { path: 'jobId', select: 'title department' }
        ]
      },
      { path: 'interviewRoundId', select: 'name' }
    ]);

    res.status(201).json(savedInterview);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get interview sessions for a specific application
router.get('/applications/:applicationId/interview-sessions', async (req, res) => {
  try {
    const { applicationId } = req.params;
    
    const interviews = await InterviewSession.find({ applicationId })
      .populate('interviewRoundId', 'name roundNumber')
      .populate('interviewer', 'name email')
      .sort({ createdAt: -1 });

    res.json(interviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;