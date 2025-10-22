const express = require("express");
const router = express.Router();
const Holiday = require("../models/Holiday");


// Get all holidays with filters
 

router.get("/",  async (req, res) => {
  try {
    const {
      year,
      month,
      branch,
      department,
      role,
      search,
      page = 1,
      limit = 10
    } = req.query;

    let filter = { isActive: true };
    
    // Date filtering
    if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(parseInt(year) + 1, 0, 1);
      filter.date = { $gte: startDate, $lt: endDate };
    }
    
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);
      filter.date = { $gte: startDate, $lt: endDate };
    }

    // Scope filtering
    if (branch) filter['scope.branch'] = branch;
    if (department) filter['scope.department'] = department;
    if (role) filter['scope.role'] = role;

    // Search filter
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const holidays = await Holiday.find(filter)
      .populate("scope.branches scope.departments scope.roles")
      .sort({ date: 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Holiday.countDocuments(filter);

    res.json({
      holidays,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});




// Create holiday
 
 




router.post("/", async (req, res) => {
  try {
    const { scope } = req.body;

    // Initialize empty object
    const scopeData = { type: scope.type };

    // Fill only relevant array based on type
    if (scope.type === 'branch') {
      scopeData.branches = scope.branch || [];
    } else if (scope.type === 'department') {
      scopeData.departments = scope.department || [];
    } else if (scope.type === 'role') {
      scopeData.roles = scope.role || [];
    }

    const holiday = new Holiday({
      ...req.body,
      scope: scopeData
    });

    const savedHoliday = await holiday.save();

    // Populate for response
    const populatedHoliday = await Holiday.findById(savedHoliday._id)
     

    res.status(201).json(populatedHoliday);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});











// Update holiday
 
router.put("/:id", async (req, res) => {
  try {
    const holiday = await Holiday.findById(req.params.id);
    if (!holiday) {
      return res.status(404).json({ message: "Holiday not found" });
    }

    // Check if holiday is expired
    if (holiday.isExpired) {
      return res.status(400).json({ message: "Cannot update expired holidays" });
    }

    // Prevent updating date to past
    if (req.body.date && new Date(req.body.date) < new Date()) {
      return res.status(400).json({ message: "Cannot set holiday date to past" });
    }

    const { scope } = req.body;

    // Initialize empty object
    const scopeData = { type: scope.type };

    // Fill only relevant array based on type
    if (scope.type === 'branch') {
      scopeData.branches = scope.branch || [];
    } else if (scope.type === 'department') {
      scopeData.departments = scope.department || [];
    } else if (scope.type === 'role') {
      scopeData.roles = scope.role || [];
    }

    // Update holiday
    const updatedHoliday = await Holiday.findByIdAndUpdate(
      req.params.id,
      { ...req.body, scope: scopeData },
      { new: true, runValidators: true }
    ).populate("scope.branches scope.departments scope.roles"); // ✅ populate added

    res.json(updatedHoliday);

  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
});






// Delete holiday
router.delete("/:id",  async (req, res) => {
  try {
    const holiday = await Holiday.findById(req.params.id);
    
    if (!holiday) {
      return res.status(404).json({ message: "Holiday not found" });
    }

    // Check if holiday is expired (past date)
    if (holiday.isExpired) {
      return res.status(400).json({ 
        message: "Cannot delete expired holidays" 
      });
    }

    await Holiday.findByIdAndDelete(req.params.id);
    
    res.json({ message: "Holiday deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get holidays for user based on their organization
router.get("/user/my-holidays",  async (req, res) => {
  try {
    const user = req.user;
    const { year } = req.query;
    
    let dateFilter = {};
    if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(parseInt(year) + 1, 0, 1);
      dateFilter = { $gte: startDate, $lt: endDate };
    }

    const holidays = await Holiday.find({
      isActive: true,
      date: dateFilter,
      $or: [
        { 'scope.type': 'national' },
        { 'scope.branch': user.organization?.branch },
        { 'scope.department': user.organization?.department },
        { 'scope.role': user.organization?.role }
      ]
    })
    .populate('scope.branch', 'name code')
    .populate('scope.department', 'name code')
    .populate('scope.role', 'name')
    .sort({ date: 1 });

    res.json(holidays);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;