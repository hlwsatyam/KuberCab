const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Application = require('../../models/jobs/applicationSchema'); // Assume this is the Application model

// Get statistics for a single HR
router.get('/stats', async (req, res) => {
  try {
    const { hrId, timeRange, startDate, endDate } = req.query;
    
    if (!hrId) {
      return res.status(400).json({ message: 'HR ID is required' });
    }

    // Validate HR ID format
    if (!mongoose.Types.ObjectId.isValid(hrId)) {
      return res.status(400).json({ message: 'Invalid HR ID format' });
    }

    // Build date filter based on timeRange parameter
    let dateFilter = {};
    if (timeRange && timeRange !== 'custom') {
      const now = new Date();
      let startDateFilter;
      
      switch (timeRange) {
        case '7days':
          startDateFilter = new Date(now.setDate(now.getDate() - 7));
          break;
        case '30days':
          startDateFilter = new Date(now.setDate(now.getDate() - 30));
          break;
        case '90days':
          startDateFilter = new Date(now.setDate(now.getDate() - 90));
          break;
        default:
          startDateFilter = new Date(now.setDate(now.getDate() - 30));
      }
      
      dateFilter = { appliedAt: { $gte: startDateFilter } };
    } else if (startDate && endDate) {
      dateFilter = { 
        appliedAt: { 
          $gte: new Date(startDate), 
          $lte: new Date(endDate) 
        } 
      };
    }

    // Get all applications for this HR
    const applications = await Application.find({
      createdBy: hrId,
      ...dateFilter
    }).populate('managerIdForReview', 'name');

    if (!applications.length) {
      return res.status(200).json({
        summary: {
          totalApplications: 0,
          applicationGrowth: 0,
          inPipeline: 0,
          avgReviewTime: 0,
          selectionRate: 0
        },
        statusDistribution: {},
        positions: [],
        managerReviews: [],
        recentActivity: []
      });
    }

    // Calculate summary statistics
    const totalApplications = applications.length;
    
    // Calculate applications in pipeline (not rejected or onboarded)
    const inPipeline = applications.filter(app => 
      !['rejected', 'onboarded'].includes(app.status)
    ).length;

    // Calculate selection rate (selected vs total with manager review)
    const reviewedApplications = applications.filter(app => 
      app.managerReview && app.managerReview.status !== 'pending'
    );
    const selectedApplications = reviewedApplications.filter(app => 
      app.managerReview.status === 'selected'
    );
    const selectionRate = reviewedApplications.length > 0 
      ? Math.round((selectedApplications.length / reviewedApplications.length) * 100) 
      : 0;

    // Calculate average review time in days
    const completedReviews = applications.filter(app => 
      app.managerReview && app.managerReview.feedbackAt && app.managerReview.assignedAt
    );
    
    let avgReviewTime = 0;
    if (completedReviews.length > 0) {
      const totalReviewTime = completedReviews.reduce((total, app) => {
        const reviewTime = (app.managerReview.feedbackAt - app.managerReview.assignedAt) / (1000 * 60 * 60 * 24);
        return total + reviewTime;
      }, 0);
      avgReviewTime = Math.round(totalReviewTime / completedReviews.length);
    }

    // Calculate application growth compared to previous period
    let applicationGrowth = 0;
    if (timeRange && timeRange !== 'custom') {
      const previousPeriodStart = new Date();
      switch (timeRange) {
        case '7days':
          previousPeriodStart.setDate(previousPeriodStart.getDate() - 14);
          break;
        case '30days':
          previousPeriodStart.setDate(previousPeriodStart.getDate() - 60);
          break;
        case '90days':
          previousPeriodStart.setDate(previousPeriodStart.getDate() - 180);
          break;
      }
      
      const previousApplications = await Application.countDocuments({
        createdBy: hrId,
        appliedAt: { 
          $gte: previousPeriodStart, 
          $lte: new Date(previousPeriodStart.getTime() + (30 * 24 * 60 * 60 * 1000)) 
        }
      });
      
      if (previousApplications > 0) {
        applicationGrowth = Math.round(((totalApplications - previousApplications) / previousApplications) * 100);
      }
    }

    // Calculate status distribution
    const statusDistribution = {};
    applications.forEach(app => {
      statusDistribution[app.status] = (statusDistribution[app.status] || 0) + 1;
    });

    // Group by position
    const positionsMap = {};
    applications.forEach(app => {
      if (!positionsMap[app.position]) {
        positionsMap[app.position] = {
          position: app.position,
          count: 0,
          experiences: [],
          salaries: [],
          statusDistribution: {}
        };
      }
      
      positionsMap[app.position].count++;
      
      if (app.experience) {
        const expMatch = app.experience.match(/(\d+)/);
        if (expMatch) {
          positionsMap[app.position].experiences.push(parseInt(expMatch[1]));
        }
      }
      
      if (app.salary) {
        const salaryMatch = app.salary.replace(/[^0-9]/g, '');
        if (salaryMatch) {
          positionsMap[app.position].salaries.push(parseInt(salaryMatch));
        }
      }
      
      positionsMap[app.position].statusDistribution[app.status] = 
        (positionsMap[app.position].statusDistribution[app.status] || 0) + 1;
    });

    // Convert positions map to array and calculate averages
    const positions = Object.values(positionsMap).map(pos => ({
      position: pos.position,
      count: pos.count,
      avgExperience: pos.experiences.length 
        ? Math.round(pos.experiences.reduce((a, b) => a + b, 0) / pos.experiences.length) 
        : 0,
      avgSalary: pos.salaries.length 
        ? Math.round(pos.salaries.reduce((a, b) => a + b, 0) / pos.salaries.length) 
        : 0,
      statusDistribution: pos.statusDistribution
    }));

    // Calculate manager review statistics
    const managerReviewsMap = {};
    applications.forEach(app => {
      if (app.managerIdForReview) {
        const managerId = app.managerIdForReview._id || app.managerIdForReview;
        const managerName = app.managerIdForReview.name || 'Unknown Manager';
        
        if (!managerReviewsMap[managerId]) {
          managerReviewsMap[managerId] = {
            managerId,
            managerName,
            pending: 0,
            completed: 0,
            reviewTimes: [],
            selected: 0
          };
        }
        
        if (app.managerReview) {
          if (app.managerReview.status === 'pending') {
            managerReviewsMap[managerId].pending++;
          } else {
            managerReviewsMap[managerId].completed++;
            
            if (app.managerReview.status === 'selected') {
              managerReviewsMap[managerId].selected++;
            }
            
            if (app.managerReview.assignedAt && app.managerReview.feedbackAt) {
              const reviewTime = (app.managerReview.feedbackAt - app.managerReview.assignedAt) / (1000 * 60 * 60 * 24);
              managerReviewsMap[managerId].reviewTimes.push(reviewTime);
            }
          }
        }
      }
    });

    // Convert manager reviews map to array and calculate averages
    const managerReviews = Object.values(managerReviewsMap).map(mgr => ({
      managerName: mgr.managerName,
      pending: mgr.pending,
      completed: mgr.completed,
      avgTime: mgr.reviewTimes.length 
        ? Math.round(mgr.reviewTimes.reduce((a, b) => a + b, 0) / mgr.reviewTimes.length) 
        : 0,
      selectionRate: mgr.completed > 0 
        ? Math.round((mgr.selected / mgr.completed) * 100) 
        : 0
    }));

    // Generate recent activity timeline
    const recentActivity = applications
      .filter(app => app.appliedAt)
      .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
      .slice(0, 10)
      .map(app => ({
        description: `New application from ${app.name} for ${app.position}`,
        timestamp: app.appliedAt.toISOString().split('T')[0],
        icon: 'application',
        type: 'neutral'
      }));

    // Add manager review activities
    const reviewActivities = applications
      .filter(app => app.managerReview && app.managerReview.feedbackAt)
      .map(app => ({
        description: `Manager reviewed ${app.name}'s application - ${app.managerReview.status}`,
        timestamp: app.managerReview.feedbackAt.toISOString().split('T')[0],
        icon: 'review',
        type: app.managerReview.status === 'selected' ? 'positive' : 
              app.managerReview.status === 'rejected' ? 'negative' : 'neutral'
      }));
    
    recentActivity.push(...reviewActivities);
    recentActivity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    recentActivity.splice(5); // Keep only 5 most recent activities

    // Return the complete statistics
    res.status(200).json({
      summary: {
        totalApplications,
        applicationGrowth,
        inPipeline,
        avgReviewTime,
        selectionRate
      },
      statusDistribution,
      positions,
      managerReviews,
      recentActivity
    });

  } catch (error) {
    console.error('Error fetching HR statistics:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

module.exports = router;