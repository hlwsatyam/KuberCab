// routes/permissionRoutes.js
const express = require("express");
const router = express.Router();
 
// Tree and permissions management
const permissionController = require("../controllers/permissionController");
const User = require("../models/User");

router.get("/tree", permissionController.getPermissionTree);
router.get("/tree/:roleId", permissionController.getPermissionTree);
router.put("/:roleId", permissionController.updateRolePermissions);
router.get("/summary", permissionController.getRolePermissionsSummary);






router.get('/users/:id/permissions', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('permissions');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Convert permissions map to plain object
    const permissions = user.permissions ? Object.fromEntries(user.permissions) : {};
    
    res.status(200).json({
      success: true,
      permissions
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user permissions
router.put('/users/:id/permissions', async (req, res) => {
  try {
    const { permissions } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update permissions dynamically
    if (permissions) {
      for (const [key, value] of Object.entries(permissions)) {
        user.permissions.set(key, value);
      }
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      permissions: Object.fromEntries(user.permissions)
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});














module.exports = router;