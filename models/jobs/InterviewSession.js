const mongoose = require("mongoose");

const interviewSessionSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
    },
    interviewRoundId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewRound",
    },
    interviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    

    question: {
      type: mongoose.Schema.Types.ObjectId,
      // This references a specific question from the job's interview rounds
    },


    startTime: {
      type: Date,
    },
    endTime: {
      type: Date,
    },
    ratings: {
      type: {},
    },
    answer: {
      type: {}, 
    },


 
    
    comments: {
      type: String,
      trim: true, 
    }, 
    
    status: {
      type: String,
      enum: [
        "scheduled",
        "in_progress",
        "completed",
        "cancelled",
        "rescheduled",
      ],
      default: "scheduled",
    },
    outcome: {
      type: String,
      enum: ["selected","not_intrested" ,"rejected", "hold", "pending"],
      default: "pending",
    },
    notes: {
      type: String,
      trim: true,
    },
    meetingLink: {
      type: String,
      trim: true,
    },
    recordingLink: {
      type: String,
      trim: true,
    },


    isFeedbackReceived: {
      type: Boolean,
      default: false
    },
    
    isHRViewed: {
      type: Boolean,
      default: false
    },


  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

const InterviewSession = mongoose.model(
  "InterviewSession",
  interviewSessionSchema
);
module.exports = InterviewSession;
