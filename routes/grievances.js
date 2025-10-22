const express = require('express');
const Grievance = require('../models/Grievance');
const { default: mongoose } = require('mongoose');
const User = require('../models/User');

const router = express.Router();

 



 


// Helper to safely convert string to ObjectId
const toObjectId = (id) => new mongoose.Types.ObjectId(id);

// ==========================
// 1️⃣ Grievances Submitted By a User
// ==========================
router.get('/dashboard/stats/:userID', async (req, res) => {
  try {
    const { userID } = req.params;
    const userObjectId = toObjectId(userID);

    const total = await Grievance.countDocuments({ submittedBy: userObjectId });
    const pending = await Grievance.countDocuments({ submittedBy: userObjectId, status: 'pending' });
    const resolved = await Grievance.countDocuments({ submittedBy: userObjectId, status: 'resolved' });
    const inProgress = await Grievance.countDocuments({ submittedBy: userObjectId, status: 'in-progress' });
    const rejected = await Grievance.countDocuments({ submittedBy: userObjectId, status: 'rejected' });

    const categoryStats = await Grievance.aggregate([
      { $match: { submittedBy: userObjectId } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const priorityStats = await Grievance.aggregate([
      { $match: { submittedBy: userObjectId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const monthlyStats = await Grievance.aggregate([
      { $match: { submittedBy: userObjectId } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    res.json({
      total,
      pending,
      resolved,
      inProgress,
      rejected,
      categories: categoryStats,
      priorities: priorityStats,
      monthly: monthlyStats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});













// Get all grievances
router.get('/:userID', async (req, res) => {
  try {
     const { userID } = req.params;
    const userObjectId = toObjectId(userID);
    const grievances = await Grievance.find({submittedBy: userObjectId})
     .populate({
  path: 'submittedBy',
  select: 'firstName lastName email',
  populate: {
    path: 'Profile',
    select: 'photo'
  }
})
      .populate('assignedTo', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});





// C
// reate grievance
router.post('/', async (req, res) => {
  try {
    const grievance = new Grievance(req.body);
    await grievance.save();
    res.status(201).json({message:'Ticket Created'});
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});




// Update grievance
router.put('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('submittedBy', 'name email')
     .populate('assignedTo', 'name email');
    res.json(grievance);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete grievance
router.delete('/:id', async (req, res) => {
  try {
    console.log(req.body)
    return
    await Grievance.findByIdAndDelete(req.params.id);
    res.json({ message: 'Grievance deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add comment
router.post('/:id/comments', async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);
    grievance.comments.push(req.body);
    await grievance.save();
    res.json(grievance);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

 


module.exports = router;