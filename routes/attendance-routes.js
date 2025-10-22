const express = require("express");
const router = express.Router();
 
 
const Attendance = require('../models/Attendance');
const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

const {
  getTodayAttendance,
  checkIn, 
  checkOut,
  getHistory,
  updateAttendance,
  requestLeave, 
  getLeaves,
  cancelLeave,
  getReport,
  getHistoryByMonthly,
  getAttendanceRecords,
} = require("../controllers/atttendanceController");
const CompOff = require("../models/CompOff");
 
router.get("/monthly",   getHistoryByMonthly);
router.get("/today",  getTodayAttendance);
router.post("/checkin",   checkIn);
router.post("/checkout",   checkOut);
router.get("/history",   getHistory);
router.get("/getAttendanceRecords",   getAttendanceRecords);

router.put("/:id",   updateAttendance);
router.post("/leave",  requestLeave);
router.get("/leave", getLeaves);
router.delete("/leave/:id", cancelLeave);
router.get("/report", getReport);




router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, status, search, startDate, endDate } = req.query;
    
    // Build filter object
    const filter = { userId: new mongoose.Types.ObjectId(userId) };
    
    if (status) {
      filter.status = status;
    }
    
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (search) {
      filter.$or = [
        { location: { $regex: search, $options: 'i' } },
        { remarks: { $regex: search, $options: 'i' } },
        { checkInLocation: { $regex: search, $options: 'i' } },
        { checkOutLocation: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Execute query with pagination
    const attendance = await Attendance.find(filter)
      .populate('userId', 'name email')
      .populate('approvedBy', 'name')
      .populate('checkedBy', 'name')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    // Get total count for pagination
    const total = await Attendance.countDocuments(filter);
    
    res.json({
      data: attendance,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get attendance statistics for a user
router.get('/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, startDate, endDate } = req.query;
    
    // Build filter object
    const filter = { userId: new mongoose.Types.ObjectId(userId) };
    
    if (status) {
      filter.status = status;
    }
    
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const stats = await Attendance.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
          approved: { $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] } }
        }
      }
    ]);
    
    res.json(stats.length > 0 ? stats[0] : {
      total: 0,
      present: 0,
      absent: 0,
      pending: 0,
      approved: 0,
      rejected: 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Export attendance data
router.get('/export/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { format, status, search, startDate, endDate } = req.query;
    
    // Build filter object
    const filter = { userId: new mongoose.Types.ObjectId(userId) };
    
    if (status) {
      filter.status = status;
    }
    
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (search) {
      filter.$or = [
        { location: { $regex: search, $options: 'i' } },
        { remarks: { $regex: search, $options: 'i' } }
      ];
    }
    
    const attendance = await Attendance.find(filter)
      .populate('userId', 'firstName email')
      .sort({ date: -1 });
    
    if (format === 'excel') {
      // Create Excel workbook
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Attendance');
      
      // Add columns
      worksheet.columns = [
        { header: 'Date', key: 'date', width: 15 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Check In', key: 'checkInTime', width: 12 },
        { header: 'Check Out', key: 'checkOutTime', width: 12 },
        { header: 'Hours Worked', key: 'hoursWorked', width: 12 },
        { header: 'Location', key: 'location', width: 20 },
        { header: 'Remarks', key: 'remarks', width: 25 }
      ];
      
      // Add rows
      attendance.forEach(record => {
        worksheet.addRow({
          date: record.date.toISOString().split('T')[0],
          status: record.status,
          checkInTime: record.checkInTime ? record.checkInTime.toTimeString().split(' ')[0] : 'N/A',
          checkOutTime: record.checkOutTime ? record.checkOutTime.toTimeString().split(' ')[0] : 'N/A',
          hoursWorked: record.hoursWorked || 'N/A',
          location: record.location || 'N/A',
          remarks: record.remarks || 'N/A'
        });
      });
      
      // Set response headers
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=attendance-${userId}.xlsx`);
      
      // Write to response
      await workbook.xlsx.write(res);
      res.end();
      
    } else if (format === 'pdf') {
      // Create PDF document
      const doc = new PDFDocument();
      
      // Set response headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=attendance-${userId}.pdf`);
      
      // Pipe PDF to response
      doc.pipe(res);
      
      // Add content
      doc.fontSize(20).text('Attendance Report', 100, 100);
      doc.fontSize(12).text(`User: ${userId}`, 100, 130);
      doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, 100, 150);
      
      // Add table
      let y = 200;
      doc.fontSize(10);
      
      // Table headers
      doc.text('Date', 50, y);
      doc.text('Status', 120, y);
      doc.text('Check In', 180, y);
      doc.text('Check Out', 240, y);
      doc.text('Hours', 300, y);
      doc.text('Location', 350, y);
      
      // Table rows
      attendance.forEach((record, i) => {
        y += 20;
        if (y > 700) {
          doc.addPage();
          y = 100;
        }
        
        doc.text(record.date.toISOString().split('T')[0], 50, y);
        doc.text(record.status, 120, y);
        doc.text(record.checkInTime ? record.checkInTime.toTimeString().split(' ')[0] : 'N/A', 180, y);
        doc.text(record.checkOutTime ? record.checkOutTime.toTimeString().split(' ')[0] : 'N/A', 240, y);
        doc.text(record.hoursWorked ? record.hoursWorked.toString() : 'N/A', 300, y);
        doc.text(record.location || 'N/A', 350, y);
      });
      
      // Finalize PDF
      doc.end();
    } else {
      res.status(400).json({ message: 'Invalid format specified' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});














router.get('/comp-off/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    // Find or create comp off record
    let compOffData = await CompOff.findOne({
      userId: userId,
      year: currentYear,
      month: currentMonth
    });

    
    res.json({
      success: true,
      data: compOffData
    });

  } catch (error) {
    console.error('Error fetching comp off data:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});





// Get comp off history for user
router.get('/comp-off/user/:userId/history', async (req, res) => {
  try {
    const { userId } = req.params;
    const { year } = req.query;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    const query = { userId: userId };
    if (year) query.year = parseInt(year);

    const compOffHistory = await CompOff.find(query)
      .sort({ year: -1, month: -1 })
      .limit(12); // Last 12 months

    res.json({
      success: true,
      data: compOffHistory
    });

  } catch (error) {
    console.error('Error fetching comp off history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});








module.exports = router;
